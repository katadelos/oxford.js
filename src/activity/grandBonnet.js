import {Vector3,CatmullRomCurve3} from 'three'
import {row,arc,both,axis,brass,gold,patina,iron,silver,steel,tar,rubber} from './bullnoseMetal.js'

// The radiator is itself the front cross-section of the bonnet. The
// three English cars share the hinge and catches but the header tanks
// are quite different. Each leaves its own line along the bonnet top.
function top(c,u){
  if(c.ghost)return .119*Math.min(1,(1-Math.abs(u))*1.74)
  if(c.fluted)return .112*Math.sqrt(1-u*u)
  return .112*(1-u**8)**.54
}

function filler(b,c,y,z){
  const {metal}=c
  b.turn([0,y,z],axis.y,metal,[[-.036,.046],[-.008,.046],[-.006,.042],[0,.041],
    [.014,.032],[.028,.032],[.03,.043],[.036,.044],[.04,.038],[.047,.034],[.052,0]],36)
  b.ring([0,y+.034,z],axis.y,.044,.0019,metal,36)
  for(const a of arc(32,t=>t)){
    const r=.032
    b.bar([r*Math.sin(a),y+.013,z+r*Math.cos(a)],[r*Math.sin(a),y+.028,z+r*Math.cos(a)],.001,patina,5)
  }
  if(!c.ghost)return
  // A little lost-wax figure on the radiator cap. Both arms return
  // into the backswept folds and the folds join behind the ankles.
  const p=(x,h,d)=>[x,y+.044+h,z+d]
  b.turn(p(0,0,0),axis.y,silver,[[0,.021],[.008,.021],[.009,.015],[.023,.012],[.027,.009]])
  b.sheet(silver,[[.02,.009,0],[.035,.007,-.01],[.049,.012,-.016],[.064,.009,-.018],
    [.077,.013,-.027],[.081,.012,-.028],[.084,.005,-.031]].map(([h,r,d])=>
    arc(14,a=>p(r*Math.cos(a),h,d+r*Math.sin(a)))),true)
  b.bar(p(0,.078,-.028),p(0,.091,-.037),.005,silver)
  b.ball(p(0,.094,-.037),.0092,silver)
  for(const k of both){
    b.pipe([p(.009*k,.078,-.028),p(.019*k,.076,-.012),p(.024*k,.081,.002)],.004,silver)
    b.sheet(silver,row(12,t=>row(14,v=>p(k*(.008+t*.027+.004*v),
      .054+t*.038+v*(.02-.017*t)+.002*Math.cos(13*v),-.022+t*(.042+.022*v)))))
    b.pipe([p(.014*k,.063,-.019),p(.017*k,.049,.004),p(.011*k,.032,.006),p(0,.027,0)],.003,silver)
  }
}

function core(b,c){
  const {nose:z,bonnet:w,header:h,frame,fluted,ghost,metal}=c
  const y=h-.117,low=frame+.065
  b.box(0,(low+y)/2,z+.049,w*2-.016,y-low,.091,tar)
  // Twin skins of crimped wires over the dark core. On the Daimler
  // the vertical flues read much more strongly than the cross ties.
  for(let x=-w+.029;x<w-.028;x+=fluted?.016:.011){
    b.sheet(fluted?'#524e49':'#353435',[low+.013,y-.01].map(v=>
      [[x-.0026,v,z],[x,v,z-.002],[x+.0026,v,z,.61]]))
  }
  for(let v=low+.016;v<y-.008;v+=fluted?.024:.012){
    b.sheet('#4d4b49',both.map(k=>[[k*(w-.025),v-.0015,z],[k*(w-.025),v,z-.004],[k*(w-.025),v+.0015,z]]))
  }
  for(const k of both){
    b.box(k*(w-.014),(low+y)/2,z+.04,.032,y-low,.113,metal)
    b.bar([k*(w-.022),low,z-.017],[k*(w-.022),y,z-.017],.0025,metal)
    b.pipe([[k*(w-.031),y-.07,z-.002],[k*(w-.038),y-.026,z-.003],
      [k*(w-.062),y-.014,z-.003],[k*(w-.111),y-.014,z-.003]],.005,metal)
    b.slab(metal,[[k*(w-.03),y-.024,z-.002],[k*(w-.067),y-.007,z-.002],
      [k*(w-.028),y-.011,z-.002],[k*(w-.026),y-.053,z-.002]],[0,0,.03])
    b.box(k*(w-.013),frame+.036,z+.045,.043,.088,.083,iron)
  }
  b.box(0,low,z+.037,2*w,.044,.095,metal)
  b.box(0,y-.002,z+.045,2*w+.012,.027,.138,metal)
  b.bar([-w,low+.015,z-.012],[w,low+.015,z-.012],.0042,metal)
  const profile=u=>y+top(c,u)
  const points=ghost?[-1,-.425,.425,1]:row(64,t=>t*2-1)
  b.sheet(metal,points.map(u=>[[u*w,y,z-.017],[u*w,profile(u),z-.017]]))
  b.sheet(metal,points.map(u=>[[u*w,profile(u),z-.017],[u*w,profile(u),z+.103]]))
  if(fluted){
    // The famous flutes are rolled front to back right over the lip.
    for(let i=-23;i<=23;i++){
      const u=i/24,x=w*u,t=profile(u),d=.0056
      b.pipe([[x,y+.01,z-.017],[x,t-.011,z-.017],[x,t-.003,z-.014],
        [x,t,z],[x,t,z+.101]],d,silver,8,13)
    }
  }else if(ghost){
    b.box(0,h-.053,z-.021,.047,.075,.009,silver)
    b.box(0,h-.053,z-.026,.039,.068,.002,'#7d292b')
    for(const k of both){
      const x=.005*k,v=h-.051+.006*k
      b.bar([x-.007,v+.016,z-.028],[x-.007,v-.018,z-.028],.001,silver,6)
      b.pipe([[x-.007,v+.016,z-.028],[x+.006,v+.016,z-.028],[x+.008,v+.009,z-.028],
        [x+.005,v+.004,z-.028],[x-.007,v+.003,z-.028]],.001,silver,6,11)
      b.bar([x,v+.003,z-.028],[x+.01,v-.018,z-.028],.001,silver,6)
    }
  }else{
    // The nameplate has a dark centre with an oval gilt surround.
    b.sheet(iron,[0,1].map(r=>arc(40,t=>[.068*r*Math.cos(t),h-.054+.024*r*Math.sin(t),z-.019])),true)
    b.pipe(arc(28,t=>[.068*Math.cos(t),h-.054+.024*Math.sin(t),z-.021]),.0022,gold,8,36,true)
    const badge=[[-5,2],[-4,-1],[-3.5,1],[-3,-1],[-2,2],[-2.4,1],[-1.4,1],[-2,-.5],
      [-.6,-.4],[0,1.6],[-.5,-.4],[.5,-.2],[1,.4],[1.5,.4],[1,-.4],[2,0],[2.6,1.5],
      [2.2,-.4],[3.6,.4],[3,-.4],[4,.4],[4.4,-1.6],[4.9,.6]]
    b.pipe(badge.map(([u,v])=>[u*.011,h-.055+v*.006,z-.022]),.001,gold,5,52)
  }
  filler(b,c,h,z+.05)
}

function bonnet(b,c){
  const {panel,dash,nose,frame,bonnet:w,header:h,ghost,fluted,lining}=c
  const z0=nose+.104,z1=dash-(ghost?.307:fluted?.238:.107)
  const width=z=>w+.042*(z-z0)/(z1-z0)
  const lip=z=>h-.12+.023*(z-z0)/(z1-z0)
  const depth=ghost?1.02:.946
  const topAt=(z,u)=>[u*width(z),lip(z)+top(c,u)*depth,z]
  // A flatter scuttle behind the bonnet, with a return over the
  // timber ash frame. The Daimler is stepped instead of faired.
  const shape=ghost?[-1,-.425,.425,1]:row(44,t=>2*t-1)
  b.sheet(panel,[z0,z1].map(z=>shape.map(u=>topAt(z,u))))
  for(const z of [z0,z1])b.pipe(row(44,t=>topAt(z,t*2-1)),.003,iron,6,58)
  for(let i=0;i<18;i++){
    const z=z0+(z1-z0)*i/18,v=z+(z1-z0)/18-.003
    b.bar(topAt(z,0),topAt(v,0),.0051,i%2?panel:steel)
  }
  const scuttleStart=fluted?z1-.024:z1
  const shell=row(10,t=>{
    const x=width(z1)+(c.side-.039-width(z1))*(fluted?1:t)
    const y=h+.018+(fluted?.095:.016*t)
    return row(48,v=>{
      const u=v*2-1,s=fluted?1:t
      const arch=(1-u**12)**.49
      return [u*x,lip(z1)+top(c,u)*depth*(1-s)+(y-lip(z1))*arch*s,scuttleStart+(dash-scuttleStart)*t]
    })
  })
  b.sheet(panel,shell)
  b.pipe(shell[0],.006,c.metal,8,58)
  b.sheet(panel,[shell[0],shell[0].map(([x,,z])=>[x,frame,z])])
  for(const k of both){
    const side=(z,y,d=0)=>[k*(width(z)+d),y,z]
    b.sheet(panel,[z0,z1].map(z=>[side(z,frame+.012),side(z,lip(z))]))
    b.sheet(panel,shell.map(r=>{
      const [x,y,z]=k<0?r[0]:r.at(-1)
      return [[x,y,z],[x,frame,z]]
    }))
    b.pipe(shell.map(r=>k<0?r[0]:r.at(-1)),.003,lining)
    b.bar(side(z0,lip(z0)),side(z1,lip(z1)),.005,iron)
    b.bar(side(z0,frame+.025),side(z1,frame+.025),.008,panel)
    const n=ghost?16:fluted?11:8
    for(let i=0;i<n;i++){
      const z=z0+.092+i*(z1-z0-.184)/(n-1)
      const blades=row(12,t=>{
        const y=frame+.127+(lip(z)-frame-.194)*t
        const a=Math.sqrt(1-(2*t-1)**6)
        return [side(z-.023*a,y),side(z-.012*a,y,.009*a),side(z+.009*a,y,.014*a)]
      })
      b.sheet(panel,blades)
      b.sheet(iron,blades.map(r=>[r[2],side(r[2][2]+.001,r[2][1])]))
    }
    for(const z of [z0+.036,z1-.036]){
      b.bar(side(z,frame+.033,.012),side(z,frame+.166,.012),.0056,patina)
      b.bar(side(z-.031,frame+.164,.012),side(z+.031,frame+.164,.012),.0054,brass)
      for(const h of [.044,.152]){
        b.bar(side(z,h+frame),side(z,h+frame,.018),.009,steel)
        b.ball(side(z,h+frame,.018),.005,c.metal)
      }
    }
    for(let j=0;j<13;j++){
      const z=z0+.044+j*(z1-z0-.092)/12
      b.ball(side(z,lip(z)-.017,.001),.0035,c.metal,7)
    }
  }
}

// Renault's shovel nose runs down to the forward axle. Leaving the
// entire annular cooler exposed behind it is what makes the shape read.
function shovel(b,c){
  const {nose,dash,frame,header,panel,bonnet:w}=c
  const stations=[[nose-.038,.207,.617],[nose-.013,.223,.768],[nose+.051,.245,.907],
    [nose+.104,.253,.955],[nose+.164,.257,.973],[dash-.132,w,1.019]]
  const skins=stations.map(([z,x,h])=>row(36,t=>{
    const u=2*t-1
    return [x*u,h-.111*(1-Math.sqrt(1-u**6)),z]
  }))
  b.sheet(panel,skins)
  b.sheet(panel,[skins[0],skins[0].map(([x,,z])=>[x,frame,z])])
  for(const k of both){
    b.sheet(panel,stations.map(([z,x,h])=>[[k*x,frame,z],[k*x,h-.111,z]]))
    b.pipe(stations.map(([z,x,h])=>[k*x,h-.111,z]),.006,c.lining)
    b.pipe(stations.slice(1).map(([z,x,h])=>[k*x,h-.132,z]),.002,patina)
    b.bar([k*w,.606,dash-.199],[k*w,.86,dash-.199],.006,iron)
    for(const h of [.655,.829])b.ball([k*w,h,dash-.199],.009,brass)
  }
  b.pipe(skins.map(r=>r[18]),.004,panel)
  const z=dash-.135
  const cooler=t=>[.372*Math.sin(t),.819+.333*Math.cos(t),z]
  const arcAt=(t,d)=>{const [x,y]=cooler((t-.5)*4.41);return [x,y,z+d]}
  b.sheet(tar,row(48,t=>[arcAt(t,0),[0,.659,z]]))
  b.sheet(iron,row(48,t=>[arcAt(t,0),arcAt(t,.122)]))
  for(let i=-20;i<=20;i++){
    const x=i*.017,h=.819+.333*Math.sqrt(1-(x/.372)**2)
    b.bar([x,.664,z-.002],[x,h,z-.002],.003,steel,6)
  }
  for(const d of [0,.121])b.pipe(row(48,t=>arcAt(t,d)),.012,panel)
  for(let i=0;i<=32;i++){
    const t=i/32
    b.bar(arcAt(t,0),arcAt(t,.12),.0038,steel,7)
  }
  filler(b,c,header-.026,z+.049)
}

function wings(b,c,k){
  const {frame,track,radius:r,wheelbase,wing,fluted,ghost,small,lining}=c
  const x=track/2,w=(c.width-track)/2-.012
  const y=frame-.174,land=r+.194,a=wheelbase/2
  for(const sign of both){
    const front=sign<0
    const h=2*r+(small?.106:fluted?.166:.144)
    // Different sweeps both in elevation and across the blade.
    // End each sweep on the flat of the running board for a tangent join.
    const path=front?
      [[r+.052,h-(small?.068:.109)],[r*.84,h-.087],[r*.43,h-.024],[0,h],
        [-r*.55,h-.044],[-r*.941,h-.171],[-r-.089,y+.253],[-land+.042,y+.034],[-land,y]]:
      [[r+.107,h-(small?.036:.209)],[r*.77,h-(small?.045:.12)],[r*.332,h-.027],[0,h],
        [-r*.541,h-.056],[-r*.915,h-.167],[-r-.104,y+.194],[-land+.042,y+.021],[-land,y]]
    const curve=new CatmullRomCurve3(path.map(([d,v])=>new Vector3(k*x,v,sign*(a+d))))
    const point=(t,u,drop=0)=>{
      const p=curve.getPoint(t)
      const lower=Math.max(0,1-7*t)
      const tip=(front&&fluted?.102:.046)*lower*u**4
      const roll=(.017*(1-u*u)+.004*Math.exp(-((Math.abs(u)-.875)**2)/.006))*Math.min(1,(1-t)*9)
      return [k*(x+u*w),p.y+roll+lower*u*u*(fluted?.043:.008)-drop,p.z-sign*tip]
    }
    b.sheet(wing,row(44,t=>row(20,v=>point(t,v*2-1))))
    b.sheet(iron,row(44,t=>row(10,v=>point(t,v*2-1,.007))))
    for(const d of both){
      b.pipe(row(38,t=>point(t,d,.003)),.005,wing,7,54)
      if(!ghost)b.pipe(row(38,t=>point(t,d*.868)),.0025,lining,6,54)
    }
    if(!ghost)b.pipe(row(29,t=>point(0,(t*2-1)*.868)),.0025,lining,6,42)
    b.pipe(row(29,t=>point(0,t*2-1,.003)),.004,wing,6,42)
    for(const t of [.195,.617]){
      const [,,z]=point(t,0)
      const v=k*(x-w-.033)
      b.pipe([[k*.37,frame,z],[v,frame+.144,z],point(t,-.91,.019),point(t,.846,.019)],.008,iron)
      for(const d of both){
        b.bar(point(t,d*.765,.019),point(t,d*.765),.006,steel)
        b.ball(point(t,d*.765),.005,wing,8)
      }
    }
  }
  const len=wheelbase-2*land
  b.box(k*x,y-.016,0,2*w,.031,len,iron)
  b.box(k*(x+w),y-.011,0,.009,.024,len,c.metal)
  for(let i=-13;i<=13;i++)b.box(k*(x+w*i/14),y+.003,0,.006,.006,len-.006,rubber)
  for(let j=-2;j<=2;j++){
    const z=len*j*.222
    b.bar([k*.357,frame-.028,z],[k*(x-.08),y-.048,z],.009,iron)
    b.bar([k*(x-.084),y-.043,z],[k*(x+w),y-.043,z],.012,iron)
    b.ball([k*(x+w+.003),y-.011,z],.004,c.metal,8)
  }
}

export function powerUnit(b,c){
  if(c.small)shovel(b,c)
  else{
    core(b,c)
    bonnet(b,c)
  }
  const {frame,nose,dash,track}=c
  b.box(0,frame+.018,(nose+dash)/2,track*.591,.04,dash-nose+.039,iron)
  const y=frame+.104,z=nose-.042
  b.turn([0,y,z],axis.z,iron,[[-.092,.014],[-.058,.015],[-.057,.027],[-.012,.027],[0,.041],[.125,.04]])
  b.bar([0,y,z-.079],[.123,y+.057,z-.079],.011,iron)
  b.turn([.123,y+.057,z-.079],axis.z,steel,[[-.134,0],[-.129,.015],[-.121,.016],[-.114,.014],
    [-.019,.014],[-.012,.016],[.015,.016],[.015,0]])
  for(const k of both)wings(b,c,k)
}
