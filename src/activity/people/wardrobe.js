// Model-space tailoring profiles. The packager turns these surfaces into
// indexed, palette-tinted meshes with the same pivot points at every scale.
import * as T from '../../../lib/three.module.min.js'
import {complexions,locks,hipOffset} from './rig.js'
const {cos,sin,abs,PI,pow,sqrt,exp,max,min}=Math
const tau=PI*2, mix=(a,b,t)=>a+(b-a)*t, saturate=x=>min(1,max(0,x))
const gauss=(x,w)=>exp(-x*x/(w*w))
const paint=c=>c.isColor?c:new T.Color(c)
const tint=(c,k)=>paint(c).clone().multiplyScalar(k)
const blend=(a,b,k)=>paint(a).clone().lerp(paint(b),k)

export function sculpt(level){
 const fine=level===0
 const buffers=new Map()
 let g
 function joint(j,dye='fixed'){
   const key=j+'/'+dye
   if(!buffers.has(key))buffers.set(key,{joint:j,dye,vertices:[],colors:[],indices:[],seam:[]})
   g=buffers.get(key)
 }
 function point(x,y,z,c){
   g.vertices.push(x,y,z)
   const {r,g:green,b}=paint(c)
   g.colors.push(r,green,b)
 }
 function surface(n,m,fn,wrap=false,reverse=false){
   const start=g.vertices.length/3
   for(let j=0;j<=m;j++){
     for(let i=0;i<=n;i++){
       point(...fn(i/n,j/m,i,j))
       if(!i||!j)continue
       const d=start+j*(n+1)+i,c=d-1,b=d-n-1,a=b-1
       if(reverse)g.indices.push(a,c,b,c,d,b)
       else g.indices.push(a,b,c,c,b,d)
     }
     if(wrap)g.seam.push([start+j*(n+1),start+j*(n+1)+n])
   }
 }
 function loft(rows,c,n=24,adjust){
   if(n>4)n=level===0?max(6,Math.round(n*.41)):level===1?max(5,Math.round(n*.225)):n
   if(level===1&&rows.length>5){
     const indices=rows.map((_,i)=>i).filter(i=>!i||i===rows.length-1||i%2)
     const original=rows
     rows=indices.map(i=>original[i])
     if(adjust){
       const fn=adjust
       adjust=(p,t,j)=>fn(p,t,indices[j])
     }
   }
   surface(n,rows.length-1,(u,v,i,j)=>{
     const [y,w,d,z=0,x=0,k=1]=rows[j],t=(u-.5)*tau
     const p=[x+w*sin(t),y,z+d*cos(t),tint(c,k)]
     if(adjust)adjust(p,t,j)
     return p
   },true)
 }
 function oval(c,x,y,z,w,h,d,n=12,m=7,rotation){
   if(max(w,h,d)<(fine?.004:.016))return
   n=max(4,Math.round(n*(fine?.5:.33)))
   m=max(3,Math.round(m*(fine?.5:.33)))
   const turn=rotation&&new T.Euler(...rotation)
   surface(n,m,(u,v)=>{
     const a=u*tau,b=(v-.5)*PI,r=cos(b)
     let dx=sin(a)*r*w,dy=sin(b)*h,dz=cos(a)*r*d
     if(turn){
       const o=new T.Vector3(dx,dy,dz).applyEuler(turn)
       dx=o.x;dy=o.y;dz=o.z
     }
     return [x+dx,y+dy,z+dz,c]
   },true)
 }
 function line(c,r,pts,taper=0,n=4,steps=(pts.length-1)*2){
    if(r<(fine?.001:.0034))return
    n=3
    steps=max(2,Math.round(steps*(fine?.49:.3)))
    const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    const f=curve.computeFrenetFrames(steps,false)
    const vs=curve.getSpacedPoints(steps)
    surface(n,steps,(u,v,i,j)=>{
      const b=u*tau,k=r*(1-taper+taper*pow(max(0,sin(v*PI)),.64))
      const x=vs[j].clone().addScaledVector(f.normals[j],cos(b)*k).addScaledVector(f.binormals[j],sin(b)*k)
      return [x.x,x.y,x.z,c]
    },true)
 }
 function finish(fit){
  const result=[]
  for(const buf of buffers.values()){
    if(!buf.vertices.length)continue
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(buf.vertices,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(buf.colors,3))
    geo.setIndex(buf.indices)
    fit(buf.joint,geo.attributes.position)
    geo.computeVertexNormals()
    const normals=geo.attributes.normal
    for(const [a,b] of buf.seam){
      const normal=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize()
      normals.setXYZ(a,...normal);normals.setXYZ(b,...normal)
    }
    result.push({joint:buf.joint,dye:buf.dye,geometry:geo})
  }
  return result
 }
 return {joint,loft,oval,line,surface,finish}
}

const sides=[-1,1]
const skinBase=complexions.map(paint)
const hairBase=locks.map(paint)

function clothes({joint,loft,oval,line,surface},lady,fine,aviator){
 const coat=paint('#ffffff'),trim=tint(coat,.53),flesh=skinBase[lady?1:0]
 const linen='#e7ddc7',gold='#c39a50',boot='#231e1c'
 joint(0,'top')
 function cloth(p,t,j,amplitude=.004){
   const wave=sin(t*11.0+p[1]*12+.8*cos(5*t+p[1]*14))+.43*cos(t*23+p[1]*31)
   p[0]+=amplitude*wave*sin(t)
   p[2]+=amplitude*wave*cos(t)
   p[3].multiplyScalar(1+.098*wave)
   p[3].multiplyScalar(.965+.053*sin(197*t+3*p[1])*cos(153*p[1]))
 }
 // Give the front a continuous fall from collar to hem. Take the
 // shoulder blades and the seat out of the back of the coat.
 const jacket=lady?[
   [.818,.2,.159,-.012,0,.57],[.838,.199,.16,-.012],[.93,.171,.136,-.004],[1.019,.145,.119,0,0,.69],
   [1.065,.144,.116],[1.128,.155,.12],[1.174,.165,.129,.002],[1.232,.176,.13,.004],
   [1.283,.181,.119,.001],[1.34,.193,.105,-.003],[1.379,.181,.093,-.002],[1.421,.102,.08,.002],[1.439,.059,.061,.009]
 ]:[
   [.73,.219,.161,-.009,0,.57],[.753,.215,.16,-.009],[.838,.206,.148,-.006],[.945,.19,.14,-.003],
   [1.021,.182,.131,-.002],[1.109,.18,.129,-.004],[1.186,.19,.13,-.009],[1.265,.203,.126,-.013],
   [1.322,.212,.117,-.014],[1.361,.212,.108,-.012],[1.394,.172,.1,-.006],[1.427,.085,.077,.005],[1.437,.063,.06,.002]
 ]
 const front=(x,y)=>{
   let j=1
   while(j<jacket.length-1&&jacket[j][0]<y)j++
   const a=jacket[j-1],b=jacket[j],q=saturate((y-a[0])/(b[0]-a[0]))
   const f=i=>mix(a[i]??0,b[i]??0,q)
   return f(3)+f(2)*sqrt(max(0,1-(x/f(1))**2))
 }
 loft(jacket,coat,48,(p,t,j)=>{
   cloth(p,t,j,.0025)
   p[3].multiplyScalar(1-.34*gauss(abs(t)-1.55,.51)*gauss(p[1]-1.23,.2))
   if(p[1]<(lady?.88:.85))p[1]-=(lady?.042:.032)*gauss(abs(t)-.34,.53)*(1-saturate((p[1]-(lady?.836:.737))*10))
   const crease=.9*sin(32*p[1]+cos(t*6))+.2*sin(87*p[1]+sin(7*t))
   p[3].multiplyScalar(1+.14*crease*gauss(abs(t)-1.15,.45))
 })
 function strip(c,rows,d,off,sharp=.05){
   surface(fine?4:2,rows.length-1,(u,v,i,j)=>{
     const [y,l,r,shading=1]=rows[j]
     const x=mix(l,r,u)*d
     return [x,y,front(x,y)+off+.002*sin(PI*u),tint(c,shading*(1-sharp*cos(u*2*PI)))]
   },false,d<0)
 }
 joint(0)
 const waistcoat='#6c6050',ribbon='#ffffff'
 if(aviator){
   // Overlapping leather fronts, storm flap and a brass roller buckle.
   joint(0,'top')
   strip(tint(coat,1.12),[[.82,-.129,.088],[1.03,-.121,.094],[1.23,-.136,.122],[1.335,-.158,.147],[1.405,-.072,.073]],1,.009)
   line(trim,.004,[[.088,.82,.137],[.094,1.03,.122],[.122,1.23,.101],[.147,1.335,.081]])
   joint(0)
   for(const d of sides)for(const y of [1.105,1.202,1.299]){
     const x=d*.082
     oval(gold,x,y,front(x,y)+.016,.009,.009,.005,16,9)
   }
   loft([[.976,.194,.146],[.983,.197,.15],[1.032,.193,.146],[1.038,.19,.144]],'#38221c',52)
   for(const d of sides){
     line(gold,.004,[[-.036,1.007+d*.024,.152],[.036,1.007+d*.024,.152]])
     line(gold,.004,[[d*.036,.983,.152],[d*.036,1.031,.152]])
   }
   line(gold,.003,[[-.016,1.007,.155],[.038,1.007,.155]])
 }else if(!lady){
   strip(waistcoat,[[1.04,-.002,.002],[1.083,-.012,.012],[1.19,-.043,.043],[1.292,-.065,.065],[1.38,-.048,.048]],1,.007)
   strip(linen,[[1.163,-.005,.005],[1.295,-.057,.057],[1.376,-.067,.067],[1.43,-.051,.051]],1,.012)
   joint(0,'band')
   strip(ribbon,[[1.164,-.003,.003],[1.235,-.023,.023],[1.32,-.018,.018],[1.362,-.014,.014],[1.389,-.022,.022]],1,.018,.24)
   loft([[1.332,.009,.009,.115],[1.348,.019,.013,.116],[1.372,.021,.013,.115],[1.384,.016,.01,.112]],ribbon,16)
 }else{
   strip('#e6d8bb',[[1.161,-.004,.004],[1.231,-.051,.051],[1.265,-.055,.055],[1.326,-.071,.071],[1.385,-.074,.074],[1.4,-.071,.071],[1.419,-.067,.067]],1,.012)
   for(let j=0;j<9;j++){
     const y=1.253+j*.014,w=.04+.018*sin(j*.31)
     line('#cfbfa2',.0022,[[-w,y+.01,front(-w,y+.01)+.016],[0,y,front(0,y)+.017],[w,y+.01,front(w,y+.01)+.016]],.4)
   }
 }
 for(const d of sides){
  joint(0,'top')
  if(aviator){
    strip(tint(coat,.76),[[.859,.068,.167],[.873,.057,.165],[.915,.064,.154]],d,.017)
    joint(0)
    strip('#bca487',[[1.272,.082,.093],[1.321,.035,.151],[1.387,.045,.136],[1.422,.043,.072]],d,.024,.18)
    continue
  }
  const facing=lady?trim:tint(coat,1.27)
  const lapel= lady?[[1.103,0,.002],[1.167,.002,.044],[1.23,.038,.085],[1.32,.065,.128],[1.388,.069,.146],[1.425,.057,.092]]:
   [[1.021,0,.002,.8],[1.104,.001,.026],[1.206,.035,.085],[1.268,.051,.116],[1.312,.058,.149],[1.323,.059,.121],[1.345,.061,.149],[1.402,.061,.097],[1.429,.054,.074]]
  strip(facing,lapel,d,.013,.19)
  line(lady?'#a99262':trim,.0021,lapel.map(([y,x])=>[d*x,y,front(x,y)+.014]),.35)
  if(!lady){
    joint(0)
    strip(linen,[[1.335,.027,.03],[1.37,.014,.048],[1.404,.002,.056],[1.423,.01,.05]],d,.023)
    joint(0,'top')
    strip(tint(coat,.81),[[.904,.079,.158],[.917,.065,.164],[.945,.065,.16],[.947,.069,.155]],d,.008)
  }
 }
 joint(0)
 if(aviator){
  const scarf='#ac3120'
  loft([[1.351,.096,.073,.034,0,.63],[1.377,.116,.098,.017],[1.403,.108,.107,.019,0,.74],
    [1.419,.106,.105,.017],[1.445,.1,.097,.02],[1.46,.079,.077,.016,0,.65]],scarf,48,
    (p,t,j)=>{p[1]+=.012*sin(t+j*.58);p[3].multiplyScalar(.9+.11*cos(5*t+j))})
  oval('#8d2018',.074,1.413,-.067,.053,.035,.042,22,13)
  strip(scarf,[[1.223,.025,.058],[1.258,.008,.07],[1.346,-.053,.056],[1.39,-.053,.071]],1,.032,.14)
 }else if(!lady){
  line('#be9754',.0022,[[.008,1.088,.133],[.073,1.04,.124],[.106,1.045,.106],[.132,1.070,.085]],0,5)
  for(let j=0;j<5;j++)oval(tint(gold,.85),.013+j*.01,1.082-j*.008,.144-.003*j,.0026,.003,.0012,6,4)
  for(let j=0;j<2;j++)oval('#bba476',.002,1.088+.057*j,front(0,1.088+.057*j)+.013,.006,.006,.004)
  for(let j=0;j<3;j++)oval('#261f1b',-.006,.843+.092*j,front(-.006,.843+.092*j)+.009,.009,.009,.005)
  joint(0,'top')
  strip(tint(coat,.78),[[.716,-.012,.002],[.8,-.016,.004],[.93,-.015,.007],[1.041,-.008,.001]],1,.006)
  line(trim,.0018,[[0,.725,.154],[0,.83,.145],[0,.943,.14],[0,1.047,.132]])
 }else{
  for(let j=0;j<6;j++)oval(gold,0,1.089-.042*j,front(0,1.089-.042*j)+.008,.006,.006,.005)
  loft([[1.01,.151,.125,0],[1.035,.149,.124,0],[1.06,.149,.122,0]],'#292622',56)
  oval(gold,0,1.035,.125,.041,.022,.008)
  oval('#413625',0,1.035,.13,.034,.016,.005)
 }
 joint(0)
 if(!aviator){
  loft([[1.38,.072,.073],[1.411,.08,.084],[1.428,.078,.088,.008],[1.451,.072,.078,.011],[1.46,.07,.075,.011],[1.461,.056,.061,.011]],linen)
  loft([[1.407,.081,.084],[1.411,.083,.085],[1.417,.081,.085]],tint(linen,.83))
 }
 joint(0,'skin')
 loft([[1.438,.061,.059,.01,0,.8],[1.466,.059,.059,.013,0,.68],[1.501,.054,.057,.016,0,.57],[1.545,.058,.062,.02]],tint(flesh,.69))
 if(lady){
  joint(0)
  oval(gold,0,1.392,.108,.02,.024,.008)
  oval('#4e251f',0,1.392,.115,.015,.019,.007)
  joint(4,'suit')
  loft([[.096,.298,.327,-.065,0,.47],[.105,.312,.344,-.066],[.128,.313,.335,-.066],[.17,.307,.323,-.061],
    [.18,.305,.317,-.059,0,.72],[.194,.301,.317,-.059],[.23,.294,.302,-.054],[.372,.265,.263,-.048],
    [.558,.232,.214,-.039],[.71,.205,.174,-.034],[.817,.173,.138,-.023],[.88,.153,.123,-.018,0,.59],[.957,.14,.12,-.012,0,.65]],coat,90,
    (p,t,j)=>{
      const f=1-saturate((p[1]-.1)*1.25),ang=t+.112*f*cos(3*t)
      const pleat=sin(ang*13)+.55*sin(ang*23)+.23*sin(ang*39)
      p[0]+=.011*pleat*sin(t)*f
      p[2]+=.016*pleat*cos(t)*f
      p[1]+=.019*sin(t*3)*f
      p[3].multiplyScalar(.89+pleat*.205)
      if(j===2||j===5)p[3].multiplyScalar(.49)
    })
 }
 const trouser='#ffffff'
 for(const d of sides){
   // One trouser leg from the break over the shoe up to the seat.
   // The crease crosses the knee without two overlapping cuffs.
   const x=d*hipOffset
   if(!lady){
     joint(d*2,'trousers')
     loft([[.071,.065,.084,.006,x,.72],[.092,.068,.085,.004,x],
       [.116,.067,.081,.004,x],[.142,.064,.074,-.002,x],[.176,.063,.073,-.004,x],
       [.27,.066,.079,-.01,x],[.326,.068,.078,-.009,x],[.376,.068,.073,-.003,x],
       [.412,.069,.075,0,x],[.437,.07,.079,.002,x],[.461,.069,.078,.003,x],
       [.51,.07,.078,-.001,x],[.592,.075,.084,-.004,x],[.684,.082,.093,-.008,x],
       [.746,.089,.101,-.011,x],[.798,.092,.101,-.013,x,.83],[.86,.084,.087,-.014,x,.63]],trouser,24,
       (p,t,j)=>{
         cloth(p,t,j,.0017)
         const fold=.006*gauss(p[1]-.127,.049)+.003*gauss(p[1]-.438,.045)
         p[1]+=fold*sin(j*1.5+2*t)
         p[2]+=.004*gauss(t,.18)+fold*cos(3*t+.8*j)
       })
   }
   if(aviator){
     joint(d*2)
     loft([[.061,.053,.084,.01,x],[.102,.072,.09,.003,x],[.199,.071,.088,-.006,x],
       [.306,.08,.092,-.01,x],[.339,.08,.094,-.01,x],[.343,.084,.096,-.01,x],[.365,.084,.098,-.009,x]],'#392820',28)
   }
   joint(d*8)
   loft([[.001,0,0,.055,x],[.001,.051,.132,.055,x],[.003,.055,.14,.054,x],[.029,.055,.14,.054,x]],'#1e1816',22)
   loft([[.029,.054,.138,.055,x],[.046,.053,.137,.056,x],[.061,.051,.131,.05,x],
     [.075,.046,.096,.026,x],[.092,.043,.072,.011,x],[.124,.041,.055,0,x],[lady?.21:.157,.041,.05,0,x]],boot,22)
   line('#604236',.0016,[[x-.048,.048,.11],[x-.029,.066,.115],[x,.072,.119],[x+.029,.066,.115],[x+.048,.048,.11]])
   // One sleeve and a natural, loosely curled hand on each swinging arm.
   joint(-d,'top')
   const ax=d*(lady?.239:.245)
   loft([[.815,.048,.052,.082,ax,.63],[.827,.054,.056,.081,ax],[.874,.054,.058,.071,ax],
    [.931,.057,.063,.049,ax],[1.013,.064,.069,.01,ax],[1.034,.065,.073,.001,ax],
    [1.046,.061,.066,.001,ax],[1.065,.066,.071,-.008,ax],[1.108,.064,.067,-.014,ax-.003*d],
    [1.186,.064,.077,-.012,ax-.01*d],[1.291,.071,.087,-.003,ax-.029*d],
    [1.336,lady?.081:.069,.093,0,ax-.04*d],[1.373,lady?.068:.051,.066,0,ax-.057*d],[1.385,.035,.038,0,ax-.069*d],[1.39,.001,.001,0,ax-.078*d]],coat,22,
     (p,t,j)=>{cloth(p,t,j,.0028);p[1]+=gauss(p[1]-1.02,.22)*.0038*sin(t*3+j*1.7);p[3].multiplyScalar((.88+.15*sin(t)*d)*(1+.17*gauss(p[1]-1.026,.046)*sin(128*p[1]+t*2)))})
   for(let j=0;j<3;j++)oval(trim,ax+.05*d,.844+j*.019,.105-j*.006,.005,.006,.006,7,4)
   joint(-d)
   if(aviator){
     const leather='#553426'
     loft([[.771,.001,.001,.092,ax],[.774,.035,.04,.092,ax],[.781,.043,.05,.091,ax],[.82,.066,.068,.08,ax],
       [.873,.07,.073,.071,ax],[.882,.069,.072,.07,ax],[.884,.045,.05,.069,ax]],'#38211b',32)
     // The gauntlet ends at the wrist. Curl each padded finger from the
     // knuckle over the handle, with a shorter reach for the little finger.
     joint(-d*12)
     loft([[.701,.019,.037,.104,ax],[.719,.024,.046,.103,ax],[.749,.026,.046,.098,ax],
       [.772,.023,.038,.092,ax],[.801,.026,.036,.089,ax],[.821,.021,.024,.086,ax]],leather,28)
     for(let j=0;j<4;j++){
       const z=.071+j*.021
       const end=[1.18,1.64,1.73,1.57][j]
       const points=Array.from({length:8},(_,i)=>{
         const a=-.24+(end+.24)*i/7
         return [ax+d*.062*(cos(a)-1),.714-.057*sin(a),z]
       })
       line(tint(leather,1-.04*j),.012,points,.09,8,19)
       oval(leather,...points.at(-1),.01,.01,.011,12,9)
       line('#80513a',.0016,[[ax+d*.017,.762,z],[ax+d*.025,.736,z],[ax+d*.024,.719,z]],.2)
     }
     line(leather,.016,[[ax-d*.011,.771,.111],[ax-d*.035,.769,.141],[ax-d*.059,.751,.145],[ax-d*.075,.731,.137]],.15,8,12)
     oval(leather,ax-d*.075,.731,.137,.014,.013,.013,14,9)
     continue
   }
   loft([[.797,.025,.032,.087,ax],[.8,.039,.042,.086,ax],[.827,.04,.045,.078,ax],[.837,.041,.046,.075,ax]],linen,16)
   if(!lady)joint(-d,'skin')
   const hand=lady?'#bca67e':tint(flesh,.86)
   loft([[.714,.018,.037,.103,ax-.002*d,.66],[.728,.023,.042,.1,ax],[.76,.022,.043,.096,ax],
     [.79,.022,.032,.09,ax],[.818,.023,.029,.084,ax]],hand,15)
   if(!lady)joint(-d*9,'skin')
   for(let j=0;j<4;j+=fine?1:2){
     const dz=.075+.019*j,h=[.669,.651,.645,.656][j],w=.009+j*.0006
     line(hand,w,[[ax,.736,dz],[ax+.001*d,.706,dz+.002],[ax-.012*d,h+.014,dz+.002],[ax-.027*d,h,dz-.004]],.18,7,6)
     oval(hand,ax-.027*d,h,dz-.004,w*.83,w*.85,w*.81,8,5)
   }
   if(!lady)joint(-d,'skin')
   line(hand,.014,[[ax-.01*d,.768,.112],[ax-.018*d,.744,.139],[ax-.026*d,.707,.141]],.29,7)
   oval(hand,ax-.026*d,.707,.141,.011,.012,.011,8,5)
 }
}

function portrait({joint,loft,oval,line,surface},type,fine){
 const lady=type===1
 const flesh=skinBase[type],hair=hairBase[type]
 joint(3,'skin')
 // Face widths, projecting chin, maxilla and cranial vault, in metres from the root.
 const profile=[
  [1.475,.006,.076,.066],[1.477,.019,.089,.045],[1.482,.03,.094,.02],
  [1.495,lady?.043:.047,.096,-.017],[1.51,lady?.052:.059,.097,-.04],
  [1.526,lady?.06:.065,.099,-.054],[1.543,lady?.067:.071,.098,-.065],[1.565,.076,.095,-.079],
  [1.586,.079,.097,-.099],[1.604,.078,.096,-.106],[1.621,.077,.099,-.106],
  [1.64,.079,.094,-.099],[1.661,.078,.09,-.089],[1.684,.07,.079,-.077],
  [1.705,.051,.057,-.06],[1.719,.026,.022,-.032],[1.724,.001,-.006,-.008]
 ]
 function scan(y){
   let j=1
   while(j<profile.length-1&&y>profile[j][0])j++
   const a=profile[j-1],b=profile[j],u=saturate((y-a[0])/(b[0]-a[0]))
   return a.map((v,i)=>mix(v,b[i],u))
 }
 function skin(x,y){
   const [,w,f]=scan(y),dx=abs(x),p=dx/w
   const bridge=gauss(x,.011)*gauss(y-1.581,.03)
   const nasal=gauss(x,.013)*gauss(y-1.558,.011)
   const alar=gauss(dx-.012,.0065)*gauss(y-1.554,.0075)
   const socket=gauss(dx-.032,.023)*gauss(y-1.596,.015)
   const cheek=gauss(dx-.042,.022)*gauss(y-1.567,.018)
   const brow=gauss(dx-.032,.024)*gauss(y-1.614,.009)
   const jaw=gauss(dx-.044,.018)*gauss(y-1.522,.024)
   const philtrum=gauss(dx-.004,.0032)*gauss(y-1.542,.008)
   const lips=gauss(x,.026)*gauss(y-1.529,.008)
   const fold=gauss(dx-(.02+(1.552-y)*.46),.004)*gauss(y-1.541,.015)
   const chin=gauss(x,.023)*gauss(y-1.493,.012)
   const z=f*sqrt(max(0,1-p*p*pow(max(p,.001),.45)))+
    (lady?.014:.019)*bridge+.021*nasal+.012*alar-.009*socket+.0065*cheek+.003*brow-.0018*jaw+
    .0018*philtrum+.006*lips-.0015*fold+.007*chin
   const brightness=1-.23*socket-.1*jaw-.15*fold-.08*philtrum-.16*gauss(y-1.545,.005)*gauss(x,.019)
     -.12*gauss(y-1.515,.005)*gauss(x,.022)-.39*saturate((y-1.568)/.082)
   let c=blend(flesh,'#b85344',.23*cheek+.19*nasal+.17*alar)
   if(!lady)c=blend(c,'#58453a',.27*saturate((1.555-y)/.036))
   return [x,y,z,tint(c,brightness)]
 }
 const face=(x,y,dz)=>[x,y,skin(x,y)[2]+dz]
 surface(fine?24:11,fine?31:14,(u,v)=>{
   const y=mix(1.475,1.724,v),w=scan(y)[1]
   return skin(w*(2*u-1),y)
 })
 surface(fine?10:7,fine?10:6,(u,v)=>{
   const y=mix(1.475,1.724,v),[,w,,z]=scan(y),a=(u+.5)*PI
   return [w*sin(a),y,-z*cos(a),tint(flesh,.84)]
 })
 for(const d of sides){
   // Scapha, concha and the outer rim of each ear.
   oval(tint(flesh,.8),d*.079,1.566,-.003,.012,.03,.018,12,9,[.08,0,-d*.21])
   oval(tint(flesh,.52),d*.083,1.566,.009,.006,.018,.006,9)
   line(tint(flesh,.89),.0035,[[d*.077,1.573,.013],[d*.082,1.59,.01],[d*.088,1.586,.006],[d*.088,1.568,.009],[d*.08,1.547,.01]],.32,6)
   if(lady)oval('#f8e7c3',d*.08,1.54,.014,.005,.006,.005)
   // Eyes are almond-shaped caps inset under the orbital ridge.
   const shape=u=>{
     const x=d*(.0155+u*.0315),y=1.595+.002*(u-.5),h=pow(max(0,sin(u*PI)),.78)
     return [x,y,.0057*h*(-.12*u+1.1),-.0038*h]
   }
   joint(3)
   surface(fine?10:6,fine?5:2,(u,v)=>{
     const [x,y,up,down]=shape(u),dy=mix(down,up,v)
     const iris=Math.hypot(x-d*.031+(lady?-.0016:.0011),dy-.0002)
     const color=iris<.003?'#17120e':iris<.0057?(lady?'#536350':'#493727'):iris<.0068?'#302720':'#c8b7a1'
     const z=skin(x,y+dy)[2]+(fine?.0013:.0023)+.003*sin(u*PI)*sin(v*PI)
     return [x,y+dy,z,tint(color,1-.49*pow(v,3))]
   },false,d<0)
   joint(3,'skin')
   const arch=(height,offset)=>{
     return Array.from({length:8},(_,j)=>{
       const [x,y,up,down]=shape(j/7)
       return face(x,y+(height<0?down:up)+height,offset)
     })
   }
   line('#41251d',lady?.00153:.00115,arch(.0003,.0012),.55,5)
   line(tint(flesh,.74),.0012,arch(-.0003,.0012),.48)
   line(tint(flesh,.59),.0008,arch(.004,.0008),.76)
   const spec=face(d*.031+(lady?.0004:-.0023),1.597,.0044)
   joint(3)
   oval('#efe4d1',...spec,.00094,.00092,.001,6,4)
   joint(3,'hair')
   const brow=[[.011,1.61],[.023,1.613],[.038,1.615],[.047,1.614],[.057,1.609]].map(([x,y])=>face(x*d,y+(lady?.003:0),.0011))
   line(tint(hair,.7),lady?.0034:.0037,brow,.76,6,11)
   joint(3,'skin')
   line(tint(flesh,.23),.00165,[face(.005*d,1.55,.0005),face(.009*d,1.551,.0007),face(.014*d,1.552,.001)],.64,6)
 }
 const lipColor=blend(flesh,'#8d3830',lady?.66:.46)
 surface(fine?10:6,fine?3:2,(u,v)=>{
   const x=(u-.5)*.048,h=pow(sin(u*PI),.65),y=1.528+.0042*(1-h)+(v-.5)*h*(.011-.003*gauss(x,.004))
   return [...face(x,y,.001+.0017*sin(v*PI)*h),tint(lipColor,.69+.3*cos((.21-v)*tau))]
 })
 line('#5a3027',.001,Array.from({length:11},(_,j)=>{
   const x=(j-5)*.0048
   return face(x,1.528+.004*pow(x/.024,2)-.0006*gauss(x,.004),.0028)
 }),.58)
 // Tapering hairline, temple locks and combed waves.
 joint(3,'hair')
 surface(fine?20:11,fine?6:3,(u,v)=>{
   const t=(u-.5)*tau,edge=1.514+.141*pow(saturate((cos(t)+1)*.59),1.8)+.003*sin(4*t)
   const y=mix(edge,1.71,v),[,w,f,z]=scan(y)
   const R=.004+(lady?.011:.005)*sin(PI*v)+.002*sin(24*t+3*v)+.008*gauss(y-1.561,.044)*max(0,-cos(t))
   return [(w+R)*sin(t),y,(cos(t)>0?f+R:-z+R)*cos(t),tint(hair,.89+.19*sin(23*t+3*v))]
 },true)
 for(const d of sides){
  joint(3,'hair')
  line(hair,lady?.017:.008,[[d*.065,1.654,.057],[d*.075,1.624,.034],[d*.077,1.603,.025],[d*.076,1.582,.022]],.46,8)
  if(lady){
    for(let j=0;j<4;j++)line(tint(hair,.69+j*.11),.015,
      [[-.018,1.665+j*.006,.088],[d*.036,1.653+j*.006,.092],[d*.077,1.627+j*.006,.046],[d*.085,1.612+j*.006,-.023],[d*.04,1.574+j*.006,-.116]],.5,7,15)
  }else{
    joint(3,'whiskers')
    for(let j=0;j<10;j+=fine?3:5)line(tint(hair,.77+.28*cos(4*j)),.0034,
      [[d*.0003,1.543-.00065*j,.11],[d*.009,1.543-.001*j,.108+.0004*j],[d*.019,1.541-.0014*j,.104+.0003*j],[d*.031,1.534-.0016*j,.095+.0003*j],[d*(.046-.0007*j),1.536-.002*j,.069+.0007*j]],.81,5)
    joint(3,'hair')
    for(let j=0;j<4;j++)line(tint(hair,.78+j*.08),.005,
      [[d*.058,1.667,.051],[d*.072,1.651-.005*j,.042],[d*.08,1.641-.007*j,.014],[d*.079,1.574,-.043]],.92,6)
  }
 }
 if(lady)oval(hair,0,1.564,-.116,.066,.059,.061,21,11)
 if(!lady){
  joint(3,'beard')
  loft([[1.442,.008,.018,.056],[1.454,.036,.051,.048],[1.485,.059,.084,.028],[1.517,.07,.093,.009],[1.542,.071,.084,.002],[1.563,.065,.072,-.008]],hair,45,
   (p,t,j)=>{p[2]+=.003*cos(t*19+p[1]*37);p[3].multiplyScalar(.89+.24*sin(t*18-j*.3))})
 }
}

// Flying cap and leather jacket after the 1908–09 aviation postcards
// described by the Library of Congress, Wright Papers, “The Wrights Go Public”.
function flyingCap({joint,loft,oval,line,surface}){
 const leather='#42281d',seam='#6b4631',brass='#bc8a46'
 joint(3)
 const crown=(u,v)=>{
   const a=(u-.5)*tau,b=v*PI/2,c=cos(b)
   const edge=1.535+.106*saturate(.5+.62*cos(a))-.038*gauss(abs(a)-1.62,.39)
   return [.096*sin(a)*c,mix(edge,1.747,sin(b)),.122*cos(a)*c-.009,tint(leather,.91+.12*cos(6*a))]
 }
 surface(36,10,crown,true)
 for(const u of [.19,.38,.62,.81])
   line(seam,.0023,Array.from({length:10},(_,i)=>crown(u,i/10).slice(0,3)))
 loft([[1.6,.097,.121,-.008],[1.628,.096,.119,-.008]],'#261b18',64)
 for(const d of sides){
   oval(leather,d*.086,1.563,-.012,.021,.065,.043,18,14,[.12,0,-.11*d])
   oval(seam,d*.101,1.567,-.011,.007,.038,.031,22,14)
   line('#34221b',.008,[[d*.096,1.563,.011],[d*.081,1.518,.016],[d*.045,1.478,.042],[0,1.475,.044]])
   oval(brass,d*.091,1.536,.017,.006,.006,.006)
   // Cushioned eyecups and convex, tinted lenses with a narrow brass rim.
   const x=d*.039,y=1.596
   oval('#261d1a',x,y,.091,.042,.035,.022,32,18,[0,d*.27,0])
   const glass=(a,r)=>[x+.033*r*sin(a),y+.028*r*cos(a),.119-.011*r*r-d*.008*r*sin(a)]
   line(brass,.004,Array.from({length:33},(_,i)=>glass(i*tau/32,1)),0,4,52)
   surface(28,6,(u,v)=>{
     const a=u*tau,r=1-v
     return [...glass(a,r),blend('#192127','#91a8ac',.21+.2*r*cos(a)+.54*gauss(r*cos(a)-.45,.1))]
   },true,true)
   oval('#e5e0c9',x-.009,y+.013,.118,.005,.0017,.002)
   line('#291d18',.01,[[x,y,.093],[d*.081,1.601,.062],[d*.097,1.613,0]])
 }
 line(brass,.004,[[-.012,1.604,.108],[0,1.608,.119],[.012,1.604,.108]])
}

function hats({joint,loft,oval,line},type,fine){
 const lady=type===1,boater=type===2
 joint(3,boater?'straw':'hat')
 const felt='#ffffff'
 const width=type===0?.147:lady?.204:.16
 const bend=(p,t,j)=>{
   p[1]+=((lady?-.022:.003)*sin(t)+(type===0?-.009:.003)*cos(2*t))*saturate(Math.hypot(p[0],p[2])/.125)
   if(boater)p[3].multiplyScalar(1+.07*cos(39*t))
 }
 loft([[1.659,.067,.068,0,0,.63],[1.661,width,width*1.024,0,0,.6],[1.664,width+.001,width*1.024+.001],[1.669,width,width*1.024],[1.667,.078,.082]],felt,48,bend)
 const w=lady?.121:.097,h=type===0?1.805:1.753,r=type===0?.093:w
 loft([[1.662,w,.012+w],[1.689,r,r+.014],[(1.69+h)/2,r,r+.012],[h-.008,w,w+.013],[h,w-.003,w+.011],[h,.0001,.0001]],felt,43,bend)
 joint(3,boater?'strawBand':'hatband')
 loft([[1.668,w+.002,.015+w],[1.672,w+.002,.015+w],[1.697,r+.003,r+.018],[1.7,r+.002,r+.017]],'#ffffff',43,bend)
 if(lady){
  joint(3,'flowers')
  for(const [x,y,z,col] of [[.088,1.691,.109,'#7e3034'],[.127,1.698,.081,'#e9d7b7'],[.127,1.68,.036,'#a84f47']]){
   for(let j=0;j<11;j+=fine?3:5){
     const a=j*2.39
     const r=.005+.0021*j
     oval(tint(col,.68+j*.04),x+r*sin(a)*.74,y+r*cos(a),z-r*sin(a)*.67,.014,.019,.009,8,5,[-.4,.57,a])
   }
   oval('#ac813b',x+.012,y,z+.014,.009,.008,.009)
  }
  for(let j=0;j<4;j+=fine?1:2){
    const pts=[[.1,1.668,.074],[.152,1.72,.04],[.206-j*.018,1.767+j*.012,-.022],[.221-j*.016,1.8+j*.011,-.084]]
    line(tint('#1d4a48',.61+j*.25),.012,pts,.93,6,12)
  }
 }
 if(type===0){
   joint(3,'bowler')
   loft([[1.66,.079,.087],[1.67,.148,.156],[1.678,.15,.157],[1.672,.101,.112],
    [1.714,.1,.11],[1.745,.092,.1],[1.771,.066,.072],[1.783,.029,.035],[1.785,0,0]],felt,36,
    (p,t)=>{p[1]+=.016*sin(t)**2*saturate((abs(p[0])-.09)/.05)})
 }
}

// Distinctive shapes that still read at street distance. Only the selected
// headgear, occupational dress and facial hair are exposed by the palette.
function trimmings({joint,loft,oval},lady){
 const white='#ffffff'
 joint(3,'baker')
 oval(white,0,1.703,0,.11,.067,.128,16,9)
 if(!lady){
   joint(3,'cap')
   oval(white,0,1.695,0,.119,.059,.141,18,9)
   oval(white,0,1.666,.107,.092,.011,.071,15,7)
   joint(3,'academic')
   loft([[1.658,.093,.108],[1.764,.101,.118]],white,18)
   // A square board has four corners, even on the closest model.
   loft([[1.757,.219,.219],[1.771,.219,.219],[1.771,0,0]],white,4,
     (p,t,j)=>{if(j!==2){p[0]=.154*Math.sign(sin(t+.785));p[2]=.154*Math.sign(cos(t+.785))}})
   joint(0,'academic')
   loft([[.453,.264,.13,-.125],[.876,.211,.123,-.11],[1.277,.212,.123,-.085],
     [1.364,.219,.091,-.058],[1.41,.11,.049,-.051]],white,20)
 }
 joint(0,'apron')
 loft([[.537,.188,.023,.194],[.963,.171,.019,.165],[1.08,.165,.023,.156],
   [1.24,.12,.016,.196],[1.36,.116,.016,.164]],white,18)
}

function silhouette({joint,loft},lady,level){
 const white='#ffffff',tiny=level===3,n=tiny?5:9
 joint(0,'top')
 loft(tiny?[[.76,.202,.16],[1.31,.214,.14],[1.43,.083,.07]]:[
   [.75,.21,.166],[.97,lady?.127:.17,.123],[1.13,.169,.137],
   [1.31,.216,.137],[1.385,.168,.091],[1.425,.074,.06]],white,n)
 joint(0)
 loft([[1.13,0,0,.146],[1.35,.064,.021,.14],[1.44,.055,.021,.077]],'#e4dac2',4)
 joint(3,'skin')
 loft(tiny?[[1.414,.048,.05],[1.55,.088,.108],[1.7,.07,.087]]:[
   [1.414,.046,.049],[1.486,.05,.062,.04],[1.58,.084,.111,.014],[1.668,.08,.096],[1.718,.02,.02]],skinBase[+lady],n)
 if(!tiny){
   joint(3,'hair')
   loft([[1.505,.068,.05,-.051],[1.611,.087,.066,-.05],[1.7,.075,.093]],hairBase[+lady],7)
   joint(3,'beard')
   loft([[1.456,.021,.023,.098],[1.531,.073,.067,.056]],hairBase[0],6)
 }
 joint(3,'distantHat')
 const brim=lady?.195:.15
 loft([[1.653,brim,brim],[1.666,brim,brim],[1.669,.106,.116],[1.766,.11,.122],[1.768,0,0]],white,n)
 if(lady){
   joint(4,'suit')
   loft(tiny?[[.106,.31,.33,-.045],[.955,.156,.126]]:[
     [.106,.311,.33,-.047],[.156,.31,.318,-.046],[.51,.241,.232,-.03],
     [.816,.194,.167,-.021],[.956,.152,.12]],white,tiny?6:15)
 }
 for(const d of sides){
   const x=d*.092,u=d*.235
   joint(-d,'top')
   loft(tiny?[[.797,.05,.05,.078,u],[1.346,.078,.086,0,d*.197]]:[
     [.799,.052,.054,.076,u],[1.023,.065,.069,.003,u],[1.26,.072,.084,0,d*.216],
     [1.346,.075,.08,0,d*.197],[1.383,.04,.041,0,d*.159]],white,tiny?4:7)
   if(!tiny){
     joint(-d,'skin')
     loft([[.655,.016,.033,.105,u],[.739,.026,.054,.097,u],[.821,.021,.035,.081,u]],skinBase[+lady],5)
   }
   if(!lady){
     joint(d*2,'trousers')
     loft([[.393,.076,.076,0,x],[.846,.085,.083,0,x]],white,tiny?4:7)
     joint(d*6,'trousers')
     loft([[.065,.076,.083,0,x],[.471,.075,.079,0,x]],white,tiny?4:7)
   }
   joint(d*8)
   loft([[0,0,0,.051,x],[0,.062,.14,.051,x],[.064,.058,.132,.044,x],[.119,.046,.068,0,x]],'#201d1d',tiny?4:7)
 }
}

// A single shared mesh for the bag and a second for open umbrellas.
export function prop(rain){
 const b=sculpt(2)
 if(rain){
   b.joint(10,'rain')
   b.loft([[1.547,.612,.612,.082],[1.575,.61,.61,.082],[1.695,.433,.433,.082],
     [1.77,.025,.025,.082],[1.85,.009,.009,.082]],'#ffffff',12)
   b.loft([[.635,.011,.011,.11],[1.77,.011,.011,.11]],'#593921',6)
 }else{
   b.joint(11)
   b.loft([[.31,0,0,.1],[.31,.062,.211,.1],[.323,.075,.223,.1],[.608,.075,.223,.1],
     [.632,.066,.209,.1],[.632,0,0,.1]],'#693c22',12,
     (p,t)=>{p[0]*=1.25;p[2]=.1+(p[2]-.1)*1.08})
   b.loft([[.618,.024,.085,.1],[.706,.022,.069,.1],[.706,0,0,.1]],'#31261c',8)
 }
 return b.finish((j,pos)=>{for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+(rain?.23:.247))})
}

// Below fifteen pixels use just a few coloured strips facing the camera.
function outline({joint,surface},lady){
 const strip=(y,w,h,r,x=0,col='#ffffff')=>surface(1,1,(u,v)=>[x+(2*u-1)*mix(w,r,v),y+h*v,0,col])
 joint(0,'top')
 strip(.77,.206,.61,.253)
 strip(1.38,.253,.08,.071)
 joint(3,'skin')
 strip(1.46,.081,.218,.105,0,skinBase[+lady])
 joint(3,'distantHat')
 strip(1.678,lady?.18:.145,.099,.094)
 if(lady){
   joint(4,'suit')
   strip(.069,.32,.702,.206)
 }else for(const d of sides){
   joint(d*2,'trousers')
   strip(0,.062,.77,.102,d*.104)
 }
}

export function model(lady,level,aviator=false){
 const b=sculpt(level)
 if(level<=1){
   clothes(b,lady,level===0,aviator)
   portrait(b,+lady,level===0)
   if(aviator)flyingCap(b)
   else{
     hats(b,+lady,level===0)
     if(!lady)hats(b,2,level===0)
     trimmings(b,lady)
   }
 }else if(level===4)outline(b,lady)
 else silhouette(b,lady,level)
 return b.finish((joint,pos)=>{
   if(level>1)return
   for(let j=0;j<pos.count;j++){
     const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
     if(joint===3)pos.setXYZ(j,x*1.052,y-.016+(y-1.595)*.044,z*1.037+.034)
     else if(abs(joint)<=1||abs(joint)===9||abs(joint)===12){
       const upper=saturate((y-1.015)/.27),side=saturate((abs(x)-.073)/.105)
       const slope=saturate((abs(x)-.09)/.16)*saturate((y-1.17)/.21)
       const fit=mix(.095,lady?.19:.115,upper)
       pos.setXYZ(j,x*(1-fit*side),y-.019*slope,z+.005*upper)
     }
   }
 })
}
