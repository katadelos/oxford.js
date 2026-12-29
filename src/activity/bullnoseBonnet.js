import {pi,tau,both,row,arc,axis,sky,enamel,lip,shade,brass,gold,patina,iron,steel,
  silver,tar,rubber,glass} from './bullnoseMetal.js'

// Horizontal elliptic sections at the head of the radiator. The grille
// follows the bow, returning to the hinge line on the sides of the bonnet.
function radiator(b){
  const front=(u,y,d=0)=>[.187*Math.sin(u),y,-1.168-(.145+d)*Math.cos(u)]
  const course=y=>row(48,t=>front(pi*(t-.5),y))
  b.sheet('#101011',[course(.533),course(.952)])
  for(const [y,h,c] of [[.494,.043,iron],[.534,.007,steel],[.945,.011,brass]]){
    b.sheet(c,[[-.001,y],[.004,y+.002],[.004,y+h-.002],[0,y+h]].map(([r,v])=>
      row(48,t=>[(.188+r)*Math.sin(pi*(t-.5)),v,-1.168-(.146+r)*Math.cos(pi*(t-.5))])))
  }
  b.sheet(brass,row(28,t=>{
    const angle=t*pi/2,w=Math.cos(angle)**.81,h=.146*Math.sin(angle)
    return row(48,u=>[w*.191*Math.sin(pi*(u-.5)),.952+h,-1.168-w*.149*Math.cos(pi*(u-.5)),
      .84+.19*Math.sin(pi*t)+.26*Math.exp(-((t-.17)**2)/.008)])
  }))
  // Two diagonal wires per pitch, one proud of the other. Each is
  // clipped by the header and foot, and rolled around the curved core.
  const span=1.12,step=.0186
  for(const k of both){
    for(let j=-22;j<=22;j++){
      const y=.74+j*step,u=Math.max(-span,(.541-y)/.171),v=Math.min(span,(.945-y)/.171)
      if(v<=u)continue
      b.sheet(k>0?'#4a4946':'#363534',row(Math.ceil((v-u)*21),t=>{
        const a=u+(v-u)*t,h=y+a*.171
        return [front(a*k,h-.0016,.003),front(a*k,h,.0045),front(a*k,h+.0016,.003)]
      }))
    }
    b.sheet(brass,[.534,.544,.939,.952].map(y=>row(14,t=>{
      const a=k*(span+t*(pi/2-span))
      return [.191*Math.sin(a),y,-1.168-.15*Math.cos(a),.73+.28*Math.cos(5*t)]
    })))
    b.bar([k*.171,.535,-1.234],[k*.171,.947,-1.234],.004,gold)
  }
  const cap=[0,1.088,-1.222]
  b.turn(cap,axis.y,brass,[[-.017,.041],[0,.041],[.006,.035],[.008,.026],[.041,.026],
    [.044,.029],[.051,.029],[.053,.024],[.055,0]],44)
  b.ring(cap,axis.y,.034,.0025,gold)
  for(const a of arc(32,t=>t)){
    const x=.026*Math.cos(a),z=-1.222+.026*Math.sin(a)
    b.bar([x,1.097,z],[x,1.129,z],.00086,patina,5)
  }
}

// The folded returns of the louvres grow from flush skin to a 12 mm lip.
// Both banks face backwards. Pitch follows the taper up to the scuttle.
function bonnet(b){
  const panel=(z,y)=>(.187+.108*(z+1.168)/.862)-.009*(.951-y)
  const top=(t,z)=>{
    const s=(z+1.168)/.862
    return [panel(z,.951)*Math.sin(pi*(t-.5)),.951+(.147+.046*s)*Math.cos(pi*(t-.5))**.66,z]
  }
  const stations=[-1.168,-1.164,-1.117,-.358,-.306]
  b.sheet(sky,stations.map(z=>row(42,t=>top(t,z))))
  for(const z of [-1.163,-.311])b.pipe(row(24,t=>top(t,z)),.003,shade,7,32)
  for(const k of both){
    const at=(y,z,d=0)=>[k*(panel(z,y)+d),y,z]
    b.sheet(sky,stations.map(z=>[at(.512,z),at(.949,z)]))
    b.bar(at(.95,-1.169),at(.95,-.304),.0028,steel)
    for(let i=0;i<14;i++){
      const a=-1.156+.06*i
      b.bar(at(.95,a),at(.95,a+.052),.0045,enamel)
      for(const y of [.936,.963])b.ball(at(y,a+.026,.002),.0032,enamel,8)
    }
    for(let i=0;i<8;i++){
      const l=-1.064+i*.069
      b.sheet(enamel,row(18,t=>{
        const y=.628+.235*t
        const d=Math.sqrt(Math.max(0,1-(2*t-1)**6))
        return [at(y,l-.023*d),at(y,l-.016*d,.006*d),at(y,l-.006*d,.011*d),
          at(y,l+.002*d,.012*d),at(y,l+.004*d,.011*d)]
      }))
      b.sheet('#475158',row(14,t=>{
        const d=Math.sqrt(Math.max(0,1-(2*t-1)**6)),y=.628+.235*t
        return [at(y,l+.004*d,.0108*d),at(y,l+.006*d)]
      }))
    }
    for(const z of [-1.099,-.423]){
      const h=(y,d)=>at(y,z,d)
      b.bar(h(.535,.018),h(.691,.018),.0047,patina)
      b.bar(at(.546,z-.017,.018),at(.546,z+.017,.018),.005,gold)
      for(const y of [.545,.68]){
        b.bar(h(y,0),h(y,.019),.007,brass)
        b.ball(h(y,.019),.006,gold,9)
      }
    }
    b.bar(at(.519,-1.166),at(.519,-.302),.005,shade)
    b.sheet(sky,stations.map(z=>[at(.513,z),[k*.297,.513,z],[k*.304,.511,z],[k*.304,.505,z]]))
    for(const z of [-1.096,-.713,-.354])b.ball([k*.292,.513,z],.004,enamel,8)
  }
  b.box(0,.512,-.736,.36,.019,.882,iron)
  b.bar([0,1.1,-1.165],[0,1.146,-.308],.0035,sky)
  for(let j=0;j<16;j++){
    const z=-1.14+j*.054,y=1.1+(z+1.168)*.053
    b.bar([0,y,z],[0,y+.0014,z+.027],.004,steel)
  }
}

// Rolled mudguards, continuous from the kicked-up tips to the boards.
// The crown in the transverse section vanishes at the running board.
function wings(b,k){
  const paths=[
    [[-1.495,.733],[-1.408,.738],[-1.313,.784],[-1.18,.818],[-1.058,.827],[-.928,.808],
      [-.788,.751],[-.706,.667],[-.637,.51],[-.599,.377],[-.553,.317],[-.504,.309]],
    [[1.534,.569],[1.466,.631],[1.385,.713],[1.258,.786],[1.146,.816],[1.036,.82],
      [.9,.793],[.755,.696],[.682,.572],[.585,.369],[.527,.315],[.487,.309]]
  ]
  for(const stations of paths){
    const front=stations[0][0]<0
    const curve=[]
    for(let i=0;i<stations.length-1;i++){
      const p=stations[i],q=stations[i+1],a=stations[Math.max(i-1,0)],d=stations[Math.min(stations.length-1,i+2)]
      for(let j=0;j<5;j++){
        const t=j/5
        curve.push(p.map((v,u)=>v+(q[u]-v)*t*t*(3-2*t)+.5*t*(1-t)*((q[u]-a[u])*(1-t)-(d[u]-v)*t)))
      }
    }
    curve.push(stations.at(-1))
    function point(i,u,drop=0){
      const [z,y]=curve[i]
      const [az,ay]=curve[Math.max(0,i-1)],[dz,dy]=curve[Math.min(curve.length-1,i+1)]
      const mag=Math.hypot(dz-az,dy-ay)*(front?1:-1)
      const t=i/(curve.length-1)
      const r=(.011*(1-u*u)+.004*Math.exp(-((Math.abs(u)-.84)**2)/.002))*
        Math.min(1,(1-t)*9,t*12)-drop
      const w=front?.1:.102
      const lip=.036*Math.max(0,1-t*9)*Math.abs(u)**6
      return [k*(.497+u*w),y+r*(dz-az)/mag,z-r*(dy-ay)/mag+(front?1:-1)*lip]
    }
    b.sheet(sky,curve.map((p,i)=>row(28,t=>point(i,t*2-1))))
    b.sheet(shade,curve.map((p,i)=>row(10,t=>point(i,t*2-1,.004))))
    // The iron stay climbs inside the wheel and turns across above
    // the tyre. Keep this elbow clear of the tread even on full lock.
    const foot=[k*.276,.473,front?-.901:.793]
    const bridge=point(27,-.825,.019)
    b.pipe([foot,[k*.316,.701,front?-.914:.843],bridge,point(27,.825,.019)],.007,iron,8,14)
    for(const side of both){
      const line=curve.map((p,i)=>point(i,side,.0015))
      b.pipe(line,.003,enamel,6,curve.length)
      b.bar(point(27,side*.8,.019),point(27,side*.8,.002),.005,steel)
      b.ball(point(27,side*.8),.005,enamel,8)
    }
    b.pipe(row(20,t=>point(0,t*2-1,.001)),.003,enamel,6,28)
  }
  b.box(k*.491,.301,-.009,.212,.021,.997,iron)
  b.box(k*.596,.307,-.009,.007,.017,1.004,brass)
  for(let i=0;i<21;i++)b.box(k*(.394+.0096*i),.313,-.009,.006,.003,.994,rubber)
  for(const z of [-.467,-.245,.071,.28,.439]){
    b.bar([k*.594,.306,z],[k*.602,.306,z],.0035,gold,8)
    b.bar([k*.273,.45,z],[k*.42,.287,z],.009,iron)
  }
}

export function lamp(b,k,head,x,y,z,s,caseColour=head?brass:iron){
  const at=(a,h,d)=>[x+s*a,y+s*h,z+s*d]
  const body=(c,profile)=>b.turn([x,y,z],axis.z,c,profile.map(([d,r,f])=>[d*s,r*s,f]),44)
  body(caseColour,[[-.062,.086],[-.047,.089],[-.041,.083],[.048,.079],[.063,.072],
    [.077,.057],[.084,.027],[.086,0]])
  body(brass,[[-.099,.072],[-.099,.084],[-.096,.089],[-.089,.09],[-.085,.086],
    [-.051,.086],[-.047,.09],[-.043,.09],[-.041,.08]])
  // The reflector is set well behind the hinged brass door. Preserve
  // the unpolished annulus and the central burner in front of the bowl.
  body(patina,[[-.098,.072],[-.091,.072],[-.081,.069]])
  body(iron,[[-.081,.069],[-.064,.067],[-.062,.06]])
  body(silver,[[-.074,.069,.36],[-.066,.065,.86],[-.061,.061,1.14],[-.055,.055,.78],
    [-.046,.046,.55],[-.038,.039,.56],[-.032,.027,.73],[-.029,.016,.38],[-.028,.006,.4]])
  for(const r of [.072,.079,.086])b.ring(at(0,0,-.099),axis.z,r*s,.0014*s,gold,48,6)
  b.bar(at(0,-.055,-.06),at(0,-.004,-.06),.0036*s,brass)
  body(patina,[[-.054,.006],[-.03,.007],[-.024,0]])
  body(glass,[[-.111,0],[-.109,.031],[-.104,.056],[-.096,.073]])
  body('#efe8c1',[[-.074,0],[-.071,.009],[-.065,.013],[-.054,.009],[-.046,.006]])
  for(const side of both){
    b.bar(at(side*.089,-.03,-.078),at(side*.089,.03,-.078),.004*s,gold)
    b.ball(at(side*.089,0,-.078),.009*s,patina)
  }
  for(const h of [-.109,.083]){
    b.turn(at(0,h,.009),axis.y,brass,[[-.012,.041],[-.008,.049],[0,.05],[.032,.05],
      [.036,.053],[.04,.052],[.043,.032]].map(([d,r])=>[d*s,r*s]),32)
    b.ring(at(0,h+.031,.009),axis.y,s*.05,.002*s,gold)
  }
  b.turn(at(0,.118,.009),axis.y,iron,[[0,.039*s],[.02*s,.039*s],[.021*s,0]])
  b.bar(at(0,.139,.009),at(0,.145,.009),.043*s,brass,30)
  b.pipe(row(16,t=>at(.055*Math.cos(pi*t),.106+.071*Math.sin(pi*t),.012)),.003*s,gold,7,22)
  if(head){
    b.pipe([at(-k*.09,0,.018),at(-k*.088,-.099,.018),at(0,-.146,.018),
      at(k*.088,-.099,.018),at(k*.09,0,.018)],.008*s,iron)
    for(let j=0;j<8;j++){
      const a=tau*j/8
      b.bar(at(.038*Math.sin(a),.12,.009+.038*Math.cos(a)),
        at(.038*Math.sin(a),.145,.009+.038*Math.cos(a)),.003*s,brass,6)
    }
    b.turn(at(k*.085,0,.01),[k,0,0],brass,[[0,.022],[.011,.026],[.017,.023],[.018,.014],[.023,.013],[.026,0]].map(([d,r])=>[d*s,r*s]))
  }
}

export function frontEnd(b){
  bonnet(b)
  radiator(b)
  for(const k of both){
    wings(b,k)
    lamp(b,k,true,k*.287,.69,-1.344,1)
    lamp(b,k,false,k*.429,.912,-.178,.622)
    b.bar([k*.273,.455,-1.312],[k*.287,.544,-1.326],.011,iron)
    b.pipe([[k*.287,.586,-1.333],[k*.307,.511,-1.245],[k*.296,.482,-1.144],
      [k*.28,.478,-1.064]],.0033,patina)
    b.bar([k*.332,.885,-.159],[k*.429,.86224,-.178],.008,patina)
    b.bar([k*.335,.951,-.16],[k*.429,.86224,-.178],.005,brass)
  }
}
