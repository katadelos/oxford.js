// Model-space tailoring profiles. The packager turns these surfaces into
// indexed, palette-tinted meshes with the same pivot points at every scale.
import * as T from '../../../lib/three.core.min.js'
import {complexions,locks,hipOffset} from './rig.js'
import {portrait} from './portrait.js'
const {cos,sin,abs,PI,pow,sqrt,exp,max,min}=Math
const tau=PI*2, mix=(a,b,t)=>a+(b-a)*t, saturate=x=>min(1,max(0,x))
const gauss=(x,w)=>exp(-x*x/(w*w))
const paint=c=>c.isColor?c:new T.Color(c)
export const tint=(c,k)=>paint(c).clone().multiplyScalar(k)
export const blend=(a,b,k)=>paint(a).clone().lerp(paint(b),k)

export function sculpt(level){
 const fine=level===0
 const buffers=new Map()
 let g
 function joint(j,dye='fixed'){
   const key=j+'/'+dye
   if(!buffers.has(key))buffers.set(key,{joint:j,dye,vertices:[],colors:[],indices:[],seam:[]})
   g=buffers.get(key)
 }
 function point(x,y,z,c,lid){
   if(lid!==undefined){
     g.lids??=[]
     g.lids[g.vertices.length/3]=lid
   }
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
 function loft(rows,c,n=24,adjust,tailored=false){
   if(!tailored&&n>4)n=level===0?max(6,Math.round(n*.41)):level===1?max(5,Math.round(n*.225)):n
   if(!tailored&&level===1&&rows.length>5){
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
    result.push({joint:buf.joint,dye:buf.dye,geometry:geo,lids:buf.lids})
  }
  return result
 }
 return {joint,loft,oval,line,surface,finish}
}

const sides=[-1,1]
const skinBase=complexions.map(paint)
const hairBase=locks.map(paint)

// Trinity, POX0026422 (1910), and Early's, POX0117034 (1898).
// The front gore falls clear of the toe. More of the width is behind
// the hip, with a pair of deep pleats either side of the centre back.
// The panel widths and the set of the folds are estimates.
function skirtFold(p,t){
  const drop=saturate((.86-p[1])/.78)
  const a=t+.088*sin(3*t+.6)*drop+.071*sin(t)+.062*drop
  const back=.5-.5*cos(t)
  const gathers=.26+.74*back
  const pleat=cos(8*a+.56*cos(3*a))-.44*cos(16*a+1.12*cos(3*a))
  const fold=gathers*pleat+.38*cos(5*a+.6)+.19*sin(3*a)
  const push=(.006+.028*drop)*fold*(1-.42*gauss(PI-abs(t),.56))
  p[0]+=push*sin(t)
  p[2]+=push*cos(t)-(.025*drop+.041*gauss(p[1]-.22,.14))*back*back
  p[1]+=drop*drop*(.016*cos(t)+.006*sin(t*3)-.005*fold)
  p[3].multiplyScalar(.94+.23*fold-.12*back)
}

function clothes({joint,loft,oval,line,surface},lady,fine,aviator,living){
 const coat=paint('#ffffff'),trim=tint(coat,.53),flesh=skinBase[lady?1:0]
 const linen='#e7ddc7',gold='#c39a50'
 joint(0,'top')
 // Short, square coats and contrasting waistcoats at the Chequers,
 // POX0087099 (c.1899). Notch, rolled edge and compression across the
 // bent sleeve after POX0112612 (1913). The cloth thickness is inferred.
 const jacket=lady?[
   [.811,.19,.161,-.014,0,.42],[.81,.213,.182,-.013,0,.57],[.818,.213,.182,-.013],
   [.875,.196,.163,-.008],[.944,.166,.132,-.002],[1.011,.147,.116,0,0,.69],
   [1.057,.144,.115],[1.075,.151,.126,.005],[1.104,.154,.132,.009],
   [1.16,.166,.139,.012],[1.218,.176,.141,.011],[1.269,.183,.129,.003],
   [1.333,.195,.109,-.004],[1.369,.191,.098,-.003],[1.397,.152,.086,.001],
   [1.421,.094,.08,.002],[1.434,.062,.062,.007]
 ]:[
   [.725,.216,.159,-.007,0,.4],[.723,.237,.18,-.007,0,.56],[.732,.237,.18,-.007],
   [.773,.233,.175,-.006],[.841,.224,.161,-.005],[.918,.203,.15,-.003],
   [.986,.19,.137,-.001],[1.05,.185,.134,-.001],[1.1,.185,.134,-.003],
   [1.186,.194,.135,-.009],[1.265,.206,.129,-.011],[1.322,.214,.12,-.012],
   [1.368,.215,.106,-.011],[1.396,.17,.099,-.005],[1.427,.087,.078,.005],[1.437,.061,.06,.002]
 ]
 const front=(x,y,side=1)=>{
   let j=2
   while(j<jacket.length-1&&jacket[j][0]<y)j++
   const a=jacket[j-1],b=jacket[j],q=saturate((y-a[0])/(b[0]-a[0]))
   const f=i=>mix(a[i]??0,b[i]??0,q)
   return f(3)+side*f(2)*sqrt(max(0,1-(x/f(1))**2))
 }
 const panels=fine?48:16
 function fitCoat(p,t){
   if(!p[0]&&!p[2])return
   const y=p[1],a=abs(t),back=gauss(PI-a,.96),waist=gauss(y-1.056,.18)
   const loose=lady?saturate((abs(y-1.032)-.03)/.04):1
   const tail=1-saturate((y-jacket[1][0]-.01)/.21)
   const shoulder=gauss(a-1.54,.55)*gauss(y-1.24,.14)
   const tuck=gauss(a-2.49+.24*(y-1),.095)+.65*gauss(a-.72,.08)
   const pull=waist*cos(47*(y-1.04)+3*a+.7*sin(t))*gauss(a-1.14,.47)
   const pleats=lady?gauss(y-1.084,.058)*cos(15*t+.5):0
   // The cloth is restrained at the back seam, but pulled diagonally
   // towards each armhole over the shoulder blades.
   const blade=gauss(a-2.37,.44)*gauss(y-1.246,.113)
   const drag=blade*cos(42*(y-1.24)+4.5*(a-2.37)+.41*sin(t))
   const dart=gauss(a-2.23-.31*(y-1.03),.079)*gauss(y-1.048,.256)
   const fold=loose*(.006*pull-.004*tuck+.009*back*waist*cos(8*t)+.005*pleats+
     .005*drag+.008*blade-.004*dart)
   // Flare the quarters over the sides of the thigh, with a little
   // extra cloth behind the seat. Leave the front flat under the fly.
   p[0]+=(fold+.019*tail*cos(t)**2)*sin(t)
   p[2]+=(fold+.032*tail*sin(t)**2)*cos(t)
   p[1]+=tail*(.003*sin(3*t)-(lady?.038:.014)*gauss(a-.42,.43))
   p[3].multiplyScalar(1-.32*shoulder-.22*tuck-.32*gauss(PI-a,.05)+.15*pull+.14*pleats+
     .15*back*waist*cos(8*t)+.18*drag-.23*dart)
   // Keep the overlap on the actual panel as the vent opens with
   // the forward leg. The centre seam must bind to the same bone.
   if(a===PI)p[0]=0
   else if(!lady&&!aviator&&a>PI-.2){
     const lip=tail*gauss(PI-a-.175,.047)
     p[0]-=.024*Math.sign(t)*lip
     if(t>0)p[2]-=.012*lip
   }
 }
 // A shirtwaist ends in the belt. Only the jacketed figure has skirts
 // below the fastening. Both pieces share the same waist section.
 loft(jacket.slice(5),coat,panels,fitCoat,true)
 if(!aviator)joint(0,'facing')
 if(!aviator){
   // Turn the collar round the nape into the notch of the revers.
   // The lower edge stands free, with a strip of shadow beneath.
   const collar=[[1.358,.166,.113,.57],[1.366,.179,.119,.83],
     [1.374,.175,.116,1.17],[1.411,.123,.093,1.03],[1.427,.087,.082,.76]]
   surface(fine?28:14,collar.length-1,(u,v,i,j)=>{
     const [y,w,r,k]=collar[j],a=(u-.5)*(4.14+.48*v),end=gauss(abs(a)-2,.38)
     return [w*sin(a),y+.017*end*(1-v),-r*cos(a)-.006+.018*end,tint(coat,k)]
   },false,true)
 }
 // Fold the lining back up inside the garment to the bottom of the
 // seat. It closes the backlit silhouette below a raised arm or leg.
 loft([[.843,0,0,0,0,.24],[.827,.18,.12,-.008,0,.3],...jacket.slice(fine?0:1,6)],coat,panels,fitCoat,true)
 function strip(c,rows,d,off,sharp=.05,turnIn=false){
   const n=fine?4:2,under=+(turnIn&&rows[0][0]>=1.025)
   surface(turnIn?n+2:n,rows.length-1+under,(u,v,i,j)=>{
     const [y,l,r,shading=1]=rows[max(0,j-under)]
     const s=turnIn?saturate((i-1)/n):u,x=mix(l,r,s)*d
     const inside=turnIn&&(u===0||u===1||!j)
     return [x,y,front(x,y)+(inside?-.011:off+.002*sin(PI*s)),tint(c,shading*(1-sharp*cos(s*2*PI)))]
   },false,d<0)
 }
 joint(0)
 const ribbon='#ffffff'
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
   joint(0,'waistcoat')
   strip(coat,[[1.025,-.01,.013],[1.083,-.027,.027],[1.19,-.053,.053],[1.292,-.067,.067],[1.38,-.05,.05]],1,.006,.17,true)
   joint(0,'linen')
   strip(linen,[[1.245,-.012,.012],[1.312,-.042,.042],[1.376,-.063,.063],[1.426,-.045,.045]],1,.011,.05,true)
   joint(0,'band')
   strip(ribbon,[[1.225,-.005,.005],[1.257,-.022,.025],[1.32,-.015,.02],[1.362,-.013,.014],[1.389,-.022,.022]],1,.018,.24,true)
   loft([[1.345,.009,.009,.115],[1.364,.019,.013,.116],[1.384,.023,.013,.114],[1.396,.017,.01,.107]],ribbon,22)
 }else{
   // A shallow fan of pressed tucks runs down from the stock.
   joint(0,'linen')
   surface(fine?18:6,6,(u,v)=>{
     const neck=v**8,x=(2*u-1)*(.047+.018*v-.018*neck),y=1.209+.209*v+.028*(1-v)*(2*u-1)**2
     const tuck=cos(18*PI*u)*(1-v**3)
     return [x,y,front(x,y)+.008+.002*tuck-.01*neck,tint(linen,.89+.09*tuck)]
   })
 }
 for(const d of sides){
  joint(0,'top')
  if(aviator){
    strip(tint(coat,.76),[[.859,.068,.167],[.873,.057,.165],[.915,.064,.154]],d,.017)
    joint(0)
    strip('#bca487',[[1.272,.082,.093],[1.321,.035,.151],[1.387,.045,.136],[1.422,.043,.072]],d,.024,.18)
    continue
  }
  joint(0,'facing')
  // The roll turns over the shirt. The return along the outer edge
  // gives both the lapel and the mouth of the notch a dark underside.
  const lapel=lady?[[1.103,0,.002],[1.167,.002,.044],[1.23,.033,.085],[1.32,.057,.128],[1.388,.064,.127],[1.412,.052,.086]]:
   [[1.021,0,.005],[1.104,.014,.042],[1.206,.039,.096],[1.268,.05,.126],[1.308,.058,.151],[1.319,.059,.116],[1.344,.061,.145],[1.397,.061,.099],[1.416,.055,.075]]
  const sections=fine?[0,0,.15,.55,.95,1,1]:[0,0,.4,1,1]
  surface(sections.length-1,lapel.length-1,(u,v,i,j)=>{
    const [y,l,r]=lapel[j],s=sections[i],x=d*mix(l,r,s)
    const roll=saturate(5*v),edge=u===1||u===0
    const z=edge||v===1?-.001:.006+roll*(.011*(1-s)+.008*sin(s*PI))
    return [x,y+(edge?.002:0),front(x,y)+z,tint(coat,(lady?.77:1.12)*(edge?.37:.95+.24*sin(s*PI)))]
  },false,d<0)
  if(!lady){
    strip(tint(coat,.94),[[.89,.078,.161,.49],[.898,.071,.165],[.931,.069,.164],[.935,.068,.161,1.23]],d,.009,.12,true)
    if(d===1)strip(coat,[[1.218,.101,.165,.52],[1.222,.095,.164],[1.233,.094,.16]],d,.006,.12,true)
    joint(0,'linen')
    strip(linen,[[1.338,.03,.033],[1.37,.015,.05],[1.404,.003,.057],[1.423,.009,.047]],d,.024,.12,true)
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
  joint(0,'finery')
  line('#be9754',.002,[[.002,1.088,.142],[.043,1.051,.142],[.093,1.046,.124],[.132,1.07,.095]],0,5,20)
  joint(0,'waistcoat')
  for(let j=0;j<2;j++)oval(trim,.002,1.088+.057*j,front(0,1.088+.057*j)+.013,.006,.006,.004)
  joint(0,'facing')
  // Keep the whole button on one side of the moving fly.
  for(let j=0;j<3;j++)oval(tint(coat,.25),-.011,.843+.092*j,front(-.011,.843+.092*j)+.009,.009,.009,.005)
  strip(tint(coat,.78),[[.721,-.023,0],[.773,-.022,0],[.841,-.021,0],[.918,-.021,0],[1.041,-.013,0]],1,.006,.24)
  joint(0,'breeches')
  loft([[.781,.143,.091,-.007],[.825,.185,.113,-.005],[.854,.194,.13,-.004],[.902,.196,.144,-.003],
    [.909,.202,.151,-.002],[.919,.208,.155,-.002],[.925,.207,.154,-.002],
    [.943,.18,.124,-.003,0,.68],[.994,.165,.111,.002,0,.79]],coat,fine?22:14,null,true)
 }else{
  joint(0,'facing')
  for(let j=0;j<6;j++)oval(trim,-.007,1.089-.042*j,front(-.007,1.089-.042*j)+.008,.006,.006,.005)
  joint(0,'leather')
  loft([[1.009,.151,.124,0],[1.015,.153,.125,0],[1.049,.152,.124,0],[1.055,.149,.122,0]],'#332922',panels,null,true)
  joint(0,'finery')
  oval(gold,0,1.035,.125,.034,.02,.008)
  oval('#413625',0,1.035,.13,.027,.015,.005)
 }
 joint(0,'linen')
 if(!aviator){
  loft([[1.386,.074,.083],[1.41,.079,.086,.008],[1.424,.074,.082,.012,0,.83],[1.45,.068,.07,.011],
    [1.453,.066,.069,.011],[1.452,.049,.055,.011,0,.61]],linen,fine?20:10,
    (p,t)=>{p[1]-=.011*cos(t)+.004*gauss(t,.21)},true)
 }
 if(!living){
  joint(0,'skin')
  // The paired muscles run from the clavicles to just behind each ear.
  // Recede beneath the jaw, keeping the nape full as the head turns.
  const taper=lady?.006:0
  const neck=[[1.421,.063,.065,.013,0,.52],[1.449,.059,.062,.013,0,.7],
    [1.466,.055,.059,.015,0,.78],[1.482,.053,.058,.016,0,.71],
    [1.503,.055,.059,.017,0,.62],[1.523,.059,.062,.018,0,.66],
    [1.549,.062,.064,.022,0,.76]]
  loft(fine?neck:neck.filter((_,i)=>!(i%2)),flesh,fine?24:8,
    (p,t)=>{
      const h=saturate((p[1]-1.44)/.106)
      const muscle=gauss(abs(t)-.46-1.59*h,.27)*sin(h*PI)
      p[0]+=(.004*muscle-taper)*sin(t)
      p[2]+=(.003*muscle-taper+.0027*gauss(t,.39)*gauss(h-.3,.13))*cos(t)
      p[3].multiplyScalar(.94+.12*muscle-.27*gauss(t,.79)*h+.06*cos(3*t))
    },true)
 }
 if(lady){
  joint(0,'finery')
  oval(gold,0,1.39,.1,.018,.021,.008)
  oval('#4e251f',0,1.39,.106,.014,.017,.007)
  joint(4,'suit')
  const gores=[[.079,.272,.325,-.085,0,.41],[.072,.295,.347,-.085,0,.65],[.089,.296,.346,-.084],
    [.127,.287,.333,-.081],[.136,.284,.327,-.078,0,.79],[.144,.284,.326,-.078],[.218,.262,.302,-.068],
    [.324,.238,.276,-.057],[.451,.219,.246,-.049],[.524,.209,.224,-.043],
    [.612,.197,.201,-.037],[.716,.184,.173,-.028],[.811,.167,.134,-.015],
    [.908,.15,.113,-.008],[1.023,.134,.113,-.001,0,.65]]
  const panels=fine?gores:gores.filter((_,i)=>i%2||i===4||i===14)
  if(living){
    // Face the skirt back upwards inside the hem. Both the braid and
    // the dark lining follow the same travelling folds as the gores.
    panels.unshift([.181,.253,.291,-.073,0,.38],[.106,.267,.318,-.08,0,.27])
    joint(4,'edging')
    const bands=[.144,.148,.156,.159,.167,.171].map((y,j)=>{
      const s=(y-.144)/.074
      return [y,mix(.287,.265,s),mix(.329,.305,s),mix(-.078,-.068,s),0,[.47,1,.87,.51,.87,.42][j]]
    })
    loft(bands,coat,fine?56:32,skirtFold,true)
    joint(4,'suit')
  }
  loft(panels,coat,fine?56:32,skirtFold,true)
 }
 const trouser='#ffffff'
 if(!lady){
   joint(0,'trousers')
   loft([[.779,0,0,-.037,0,.34],[.782,.12,.076,-.025,0,.61],[.812,.163,.097,-.009,0,.79],
     [.849,.175,.086,-.004],[.866,.153,.077,0]],trouser,fine?18:10,null,true)
 }
 for(const d of sides){
   // One trouser leg from the break over the shoe up to the seat.
   // The crease crosses the knee without two overlapping cuffs.
   const x=d*hipOffset
   if(!lady){
     joint(d*2,'trousers')
     const leg=[[.091,.022,.03,-.004,x,.29],[.069,.056,.074,.004,x,.45],[.067,.068,.088,.006,x,.68],[.075,.068,.088,.006,x],
       [.091,.067,.083,.008,x],[.111,.069,.087,.005,x],[.129,.064,.074,-.001,x],
       [.154,.067,.081,-.003,x],[.195,.065,.073,-.003,x],[.282,.065,.078,-.006,x],
       [.354,.066,.074,-.005,x],[.391,.067,.072,-.002,x],[.416,.071,.076,.003,x],
       [.442,.068,.079,.005,x],[.465,.07,.078,.004,x],[.514,.071,.078,0,x],
       [.605,.076,.087,-.002,x],[.696,.083,.091,-.006,x],[.775,.085,.094,-.007,x,.86],
       [.86,.079,.086,-.008,x,.64]]
     loft(fine?leg:leg.filter((_,i)=>!(i%2)||i===13||i===19),trouser,fine?14:8,
       (p,t)=>{
         // Break diagonally over the instep, tuck behind the knee.
         const y=p[1],toe=saturate((.19-y)/.12)
         const bend=gauss(y-.427,.058),groove=gauss(t-d*1.49,.11)
         const ripple=gauss(y-.124,.048)*cos(117*y+1.3*sin(2*t)+.45*d)
         const crease=gauss(t,.25)+.65*gauss(PI-abs(t),.21)
         const fold=bend*cos(107*y+2*cos(t)+d*sin(t))*(.65-.5*cos(t))
         p[1]+=.019*toe*cos(t)+.011*(toe+bend)*sin(t+.54*d)
         p[0]+=(.006*ripple+.004*fold-.0025*groove)*sin(t)
         p[2]+=(.009*crease+.009*ripple+.008*fold)*cos(t)
         p[3].multiplyScalar(.98+.14*ripple+.15*fold-.19*groove+.06*crease)
       },true)
   }
   if(aviator){
     joint(d*2)
     loft([[.061,.053,.084,.01,x],[.102,.072,.09,.003,x],[.199,.071,.088,-.006,x],
       [.306,.08,.092,-.01,x],[.339,.08,.094,-.01,x],[.343,.084,.096,-.01,x],[.365,.084,.098,-.009,x]],'#392820',28)
   }
   bootLast({joint,surface,loft},x,d,lady,fine)
   // One sleeve and a natural, loosely curled hand on each swinging arm.
   joint(-d,living&&!aviator?'sleeve':'top')
   const ax=d*(lady?.239:.245)
   const sleeve=[[.82,.023,.029,.081,ax,.38],[.816,.052,.056,.081,ax,.68],[.824,.053,.057,.08,ax],
     [.888,.054,.059,.065,ax],[.929,.057,.063,.048,ax],[.967,.058,.064,.027,ax],
     [.987,.06,.067,.019,ax],[1.005,.063,.066,.012,ax],[1.022,.061,.067,.006,ax],
     [1.04,.064,.071,.001,ax],[1.06,.061,.068,-.004,ax],[1.084,.065,.07,-.009,ax-.002*d],
     [1.112,.064,.072,-.012,ax-.004*d],[1.165,.067,.076,-.012,ax-.008*d],
     [1.235,lady?.079:.069,.081,-.009,ax-.016*d],[1.293,lady?.086:.073,.09,-.004,ax-.028*d],
     [1.342,lady?.081:.072,.09,-.002,ax-.04*d],[1.368,lady?.075:.062,.078,-.001,ax-.052*d],
     [1.386,.05,.058,-.003,ax-.066*d],[1.395,.024,.036,-.001,ax-.076*d],[1.396,.001,.001,0,ax-.085*d]]
   loft(fine?sleeve:sleeve.filter((_,i)=>!i||i%2||i===20),coat,fine?20:8,
     (p,t)=>{
       const y=p[1],bend=gauss(y-1.039,.077),outer=d*sin(t)
       const fold=bend*cos(148*y+1.9*outer+.66*cos(t)+.34*d)*(.66+.42*cos(t))
       const puff=lady?gauss(y-1.31,.074)*cos(9*t+.8):0
       const seam=gauss(t-2.25*d,.124)
       const push=.0055*fold+.005*puff-.002*seam
       p[0]+=push*sin(t)
       p[1]+=.0127*bend*outer+.006*gauss(y-.82,.08)*cos(t)
       p[2]+=push*cos(t)
       p[3].multiplyScalar((.89+.13*outer)*(1+.26*fold+.19*puff-.19*seam))
     },true)
   if(fine&&!lady)for(let j=0;j<3;j++)oval(trim,ax+.051*d,.84+j*.019,.094-j*.006,.005,.006,.006,7,4)
   joint(-d,aviator?'leather':'linen')
   if(aviator){
     const leather='#553426'
     loft([[.771,.001,.001,.092,ax],[.774,.035,.04,.092,ax],[.781,.043,.05,.091,ax],[.82,.066,.068,.08,ax],
       [.873,.07,.073,.071,ax],[.882,.069,.072,.07,ax],[.884,.045,.05,.069,ax]],'#38211b',32)
     // The gauntlet ends at the wrist. Curl each padded finger from the
     // knuckle over the handle, with a shorter reach for the little finger.
     joint(-d*12,'leather')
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
   hand({joint,loft},d,lady,flesh,fine)
 }
 return front
}

// Transverse sections of a boot last from counter to toe. The ball of
// the foot bears ahead of the waist, with daylight under the instep.
function bootLast({joint,surface,loft},x,side,lady,fine){
  joint(8*side,'leather')
  const calf=lady?'#392820':'#322722'
  const rows=[
    // station, half breadth, sole, vamp height, shift towards great toe
    [-.084,.005,.024,.061,0],[-.079,.031,.023,.075,0],[-.054,.044,.023,.114,0],
    [-.012,.043,.022,.135,0],[.031,.041,.018,.119,.003],[.067,.047,.007,.092,.003],
    [.096,.055,0,.075,.004],[.113,.056,0,.069,.005],[.127,.055,0,.066,.006],
    [.132,.054,0,.064,.007],[.142,.052,0,.064,.008],[.171,.043,.002,.058,.01],
    [.185,.029,.004,.049,.012],[.19,.008,.006,.036,.013],[.19,0,.016,.017,.013]
  ]
  const cuts=fine?rows:[0,2,3,5,7,10,12,14].map(i=>rows[i])
  const profile=fine?[[0,0],[.94,0],[1,.011],[1,.015],[.93,.018],[.96,.031],[.77,.71],[.43,.93],[0,1]]:
    [[0,0],[1,0],[1,.016],[.84,.73],[0,1]]
  const half=profile.length-1,n=fine?12:8
  surface(2*half,cuts.length-1,(u,v,i,j)=>{
    const [z,w,b,h,inset]=cuts[j],k=min(i,2*half-i),[breadth,rise]=profile[k]
    const y=b+(rise>.1?rise*(h-b):min(rise,h-b))
    const edge=rise<=.018
    const shade=edge?(k===1?.39:k===2?.64:1.24):z===.127?.57:z===.132?1.29:1
    return [x-side*inset+(i>half?-1:1)*w*breadth,y,z,tint(edge?'#241c17':calf,shade)]
  },true)
  loft([[0,0,0,-.04,x],[0,.043,.042,-.04,x],[.024,.044,.044,-.04,x],[.029,.039,.04,-.04,x]],'#201918',n,null,true)
  loft([[.054,.042,.06,-.012,x],[.09,.042,.057,-.01,x],[.123,.039,.051,-.006,x],
    [lady?.22:.155,.043,.053,-.006,x]],calf,n,null,true)
}

// Broad metacarpal heads, a narrower heel of the hand and a staggered,
// inward curl at rest. Keep the thumb on the wrist side of a handle.
function hand({joint,loft},d,lady,flesh,fine){
  const x=d*.243,colour=lady?'#ac946d':tint(flesh,.94),dye=lady?'leather':'skin'
  joint(-d,dye)
  loft([[.704,.01,.033,.104,x,.65],[.717,.021,.042,.104,x],[.729,.024,.043,.101,x],
    [.748,.025,.041,.098,x-.002*d],[.771,.024,.036,.093,x-.003*d],
    [.793,.021,.03,.089,x],[.826,.026,.033,.082,x]],colour,fine?12:7,
    (p,t)=>{p[1]+=.005*cos(t);p[3].multiplyScalar(.91+.12*d*sin(t))},true)
  loft([[.692,.003,.003,.131,x-.049*d,.72],[.697,.01,.01,.134,x-.048*d],
    [.711,.012,.011,.14,x-.042*d],[.728,.013,.013,.136,x-.034*d],
    [.743,.014,.016,.128,x-.025*d],[.759,.015,.018,.116,x-.013*d],[.773,.008,.012,.107,x-.01*d]
  ],colour,fine?8:5,null,true)
  joint(-d*9,dye)
  for(let i=0;i<4;i++){
    const z=.073+.02*i,h=[.665,.645,.638,.646][i],r=[.009,.01,.0106,.0103][i]
    const tip=.033-.004*i,spread=(i-1.6)*.002
    const rows=[
      [h,.001,.001,z+spread,x-d*tip,.71],
      [h+.004,.007,.007,z+spread,x-d*(tip-.004),.95],
      [h+.014,r*.91,r*.87,z+spread,x-d*(tip-.013)],
      [h+.024,r*.9,r*.87,z+spread,x-d*(tip-.017),.75],
      [.692+i*.001,r*1.07,r,z+.5*spread,x+d*.001],
      [.703,r,r*.95,z,x+d*.003,.94],
      [.714,r*1.13,r*1.03,z,x+d*.003],
      [.73,r*.91,r*.95,z,x,.84]
    ]
    loft(fine?rows:[rows[0],rows[2],rows[4],rows[6],rows[7]],colour,fine?7:4,null,true)
  }
}

function silhouette({joint,loft,surface},lady,level,living){
 const white='#ffffff',tiny=level===3,n=tiny?5:12
 const waist=lady?[1.018,.135,.119]:[.918,.185,.15]
 const seam=(p,t)=>{if(abs(t)===PI)p[0]=0}
 joint(0,'top')
 loft(tiny?[waist,[1.31,.192,.14],[1.43,.083,.07]]:[
   waist,[1.13,.165,.137],[1.31,.192,.129],[1.385,.159,.096],[1.425,.074,.06]],white,n,seam)
 joint(0,'facing')
 loft([lady?[.806,.188,.162,-.011]:[.724,.215,.181,-.007],waist],white,n,seam)
 if(!lady){
   joint(0,'breeches')
   loft([[.774,.162,.115],waist,[.939,.17,.131]],white,n,seam)
 }
 joint(0)
 loft([[1.222,0,0,.143],[1.35,.056,.014,.122],[1.445,.055,.021,.067]],'#e4dac2',4)
 // Keep the apron legible all the way down a covered market aisle.
 joint(0,'apron')
 const bib=lady?[.258,.197,.267]:[.467,.202,.193]
 surface(tiny?2:4,2,(u,v,i,j)=>{
   const [y,w,z]=[bib,[waist[0],.137,.165],[1.301,.094,.147]][j]
   return [(2*u-1)*w,y,z-.065*(2*u-1)**2,white]
 })
 joint(3,'skin')
 loft(tiny?[[1.414,.048,.05],[1.55,.088,.108],[1.7,.07,.087]]:[
   [1.414,.046,.049],[1.486,.05,.062,.04],[1.58,.084,.111,.014],[1.668,.08,.096],[1.718,.02,.02]],skinBase[+lady],n)
 if(!tiny){
   loft([[1.556,.013,.011,.11],[1.57,.014,.024,.113],[1.605,.007,.007,.111]],skinBase[+lady],5)
   joint(3,'hair')
   loft([[1.505,.068,.05,-.051],[1.611,.087,.066,-.05],[1.7,.075,.093]],hairBase[+lady],7)
   joint(3,'beard')
   loft([[1.456,.021,.023,.098],[1.531,.073,.067,.056]],hairBase[0],6)
 }
 // Preserve the crown and brim at street distance. The cap peak
 // projects forwards, the boater and felt brim go all the way round.
 joint(3,'hat')
 loft(lady?[[1.639,.195,.195,.034],[1.649,.195,.195,.034],[1.65,.106,.116,.034],[1.741,.102,.116,.034],[1.741,0,0,.034]]:
   [[1.66,.145,.149],[1.67,.145,.149],[1.67,.097,.109],[1.732,.09,.104],[1.805,.097,.11],[1.805,0,0]],white,n)
 joint(3,'baker')
 loft([[1.617,.094,.102,.035],[1.681,.115,.131,.024],[1.737,.023,.024,.024]],white,tiny?4:8)
 if(!lady){
   joint(3,'cap')
   loft([[1.63,.094,.103,.033],[1.653,.113,.146,.054],[1.709,.081,.099,.01],[1.735,0,0]],white,tiny?4:8)
   joint(3,'bowler')
   loft([[1.63,.141,.146,.034],[1.639,.103,.12,.034],[1.702,.092,.11,.034],[1.744,.037,.045,.034]],white,tiny?5:9)
   joint(3,'straw')
   loft([[1.64,.16,.16,.034],[1.65,.109,.123,.034],[1.736,.11,.121,.034],[1.738,0,0,.034]],white,tiny?5:9)
   joint(3,'board')
   loft([[1.625,.114,.12,.034],[1.718,.119,.122,.034],[1.75,.213,.213,.034],[1.754,0,0,.034]],white,4)
 }
 if(lady){
   joint(4,'suit')
   loft(tiny?[[.074,.296,.366,-.1],waist]:[
     [.074,.295,.347,-.085],[.213,.264,.306,-.068],[.49,.217,.231,-.047],
     [.732,.184,.17,-.028],waist],white,tiny?8:28,tiny?null:skirtFold)
 }
 for(const d of sides){
   const x=d*.092,u=d*.235
   joint(-d,living?'sleeve':'top')
   loft(tiny?[[.776,.05,.05,.078,u],[1.035,.064,.068,.003,u],[1.346,.078,.086,0,d*.197]]:[
     [.799,.052,.054,.076,u],[1.023,.065,.069,.003,u],[1.26,.072,.084,0,d*.216],
     [1.346,.075,.08,0,d*.197],[1.383,.04,.041,0,d*.159]],white,tiny?4:7)
   if(!tiny){
     joint(-d,'skin')
     loft([[.655,.016,.033,.105,u],[.739,.026,.054,.097,u],[.821,.021,.035,.081,u]],skinBase[+lady],5)
   }
   if(!lady){
     joint(d*2,'trousers')
     loft([[.066,.069,.086,0,x],[.421,.07,.079,0,x],[.475,.07,.079,0,x],[.857,.085,.094,0,x]],white,tiny?4:7)
   }
   joint(d*8)
   loft([[0,0,0,.051,x],[0,.062,.14,.051,x],[.064,.058,.132,.044,x],[.119,.046,.068,0,x]],'#201d1d',tiny?4:7)
 }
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

// Stone figures use the same pose and fitted surfaces. Only the pedestrian
// archive adds headgear and occupational dress before the final fit.
export function figure(lady,level,aviator=false,dress){
 const b=sculpt(level)
 if(level<=1){
   const front=clothes(b,lady,level===0,aviator,!!dress)
   // Stonework and glass retain their sculpted faces. The wardrobe
   // archive attaches fitted living portraits independently.
   if(!dress)portrait(b,+lady,level===0)
   if(dress)dress(b,lady,level,aviator,front)
 }else{
   if(level===4)outline(b,lady)
   else silhouette(b,lady,level,!!dress)
   if(dress)dress(b,lady,level,aviator)
 }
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
