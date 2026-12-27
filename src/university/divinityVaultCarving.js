// Hope (1914) pp. 232–241, 246–260. The photographs distinguish
// openwork on a dark undercut, small leaves, and shields on torses.
// Keep the cut of the strokes without inventing missing inscriptions.
// Relief is abbreviated at this scale, particularly the small badges,
// beasts, supporters and the imagery in the pendant housings.
import {Color} from 'three'
import {mobile} from '../core/device.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'

const stone=new Color('#d9c39f'),edge=new Color('#ebd7af'),hollow=new Color('#816b4e')
const bed=new Color('#b79e79'),sides=[-1,1],pi=Math.PI
const n=mobile?8:12

// RCHME (1939) notes empty niches. Keep the two clear absences in
// Diliff's opposed views. The other figure placements are inferred.
export function lanterns(f,drops){
  repeatRelief(f,drops,housing)
  const figures=[]
  for(const {x,z,yaw} of drops)for(const j of [-1,0,1]){
    if(z>0&&Math.abs(x+8.01)<.01&&j===0)continue
    if(z>0&&Math.abs(x-8.01)<.01&&j===1)continue
    figures.push({x,z,yaw:yaw+pi*j/2})
  }
  repeatRelief(f,figures,doctor)
}

// The small square lanterns occur in pairs, one on each face of an
// arch. Stepped underside from B. Devine, OxfordDivinitySchoolCeiling
// (2008). The lower square becomes an octagon round the pendant flower.
function housing(f){
  const draw=mouldings(f,48),skin=patch(f,48)
  const angles=[[-1,-1],[-1,1],[1,1],[1,-1]]
  const square=(y,w,d=w)=>angles.map(([a,b])=>[a*w,y,b*d])
  const neck=[[5.463,.04],[5.49,.087],[5.526,.102],[5.535,.143],[5.561,.148]]
  const oct=(y,r)=>samples(8,t=>[r*Math.sin(2*pi*t),y,r*Math.cos(2*pi*t)],true)
  skin(stone,neck.map(([y,r])=>oct(y,r)),{wrap:true})
  skin(bed,[square(5.549,.096),square(5.56,.164),square(5.602,.164),
    square(5.615,.128),square(5.681,.136)],{wrap:true})
  const ring=oct(5.49,.076)
  for(let i=0;i<8;i++){
    const a=ring[i],b=ring[(i+1)%8],bud=[a[0]*.58,5.414,a[2]*.58]
    draw(stone,a,b,bud)
    draw(edge,b,bud,[0,5.431,0])
    draw(bed,[0,5.431,0],a,bud)
  }
  skin(hollow,[square(5.676,.1),square(6.138,.1)],{wrap:true})
  skin(stone,[square(6.006,.106),square(6.11,.162),square(6.182,.156),square(6.29,.115)],{wrap:true})
  for(const [x,z] of angles){
    const shaft=mobile?[[5.555,.024],[5.69,.019],[5.989,.019],[6.06,.032],[6.206,.002]]:
      [[5.552,.014],[5.585,.034],[5.674,.029],[5.694,.019],
      [5.989,.019],[6.018,.034],[6.056,.029],[6.109,.031],[6.206,.002]]
    skin(edge,shaft.map(([y,r])=>square(y,r).map(([u,y,v])=>[u+x*.133,y,v+z*.133])),{wrap:true})
    const tip=[.152*x,5.51,.152*z]
    draw(edge,tip,[.149*x,5.582,.118*z],[.101*x,5.56,.132*z])
    draw(bed,tip,[.136*x,5.551,.095*z],[.149*x,5.582,.118*z])
  }
  for(const j of [-1,0,1]){
    const p=(x,y,z)=>j?[z*j,y,-x*j]:[x,y,z]
    const hood=[[-.117,5.98],[-.096,6.04],[-.039,6.075],[0,6.14],[.039,6.075],[.096,6.04],[.117,5.98]]
    sweep(f,edge,hood.map(([x,y])=>p(x,y,.147)),[[-.026,-.022],[-.014,.013],[.016,.018],[.028,-.044]],
      {up:j?[j,0,0]:[0,0,1],range:48})
    for(const k of sides){
      const cusp=p(k*.031,6.013,.159)
      draw(stone,cusp,p(k*.095,6.031,.121),p(k*.069,6.06,.175))
      draw(edge,cusp,p(k*.069,6.06,.175),p(k*.031,6.074,.141))
      const spike=p(k*.069,6.174,.193)
      draw(edge,p(0,6.066,.147),spike,p(k*.056,6.092,.14))
      draw(bed,p(0,6.066,.147),spike,p(0,6.166,.14))
    }
  }
}

function doctor(f){
  const draw=mouldings(f,48),skin=patch(f,48)
  const fold=(profile,col,count)=>skin(col,profile.map(([y,w,d])=>samples(count,t=>
    [w*Math.cos(2*pi*t),y,.127+d*Math.sin(2*pi*t)],true)),{wrap:true})
  fold([[5.669,.081,.053],[5.73,.057,.04],[5.859,.066,.052],[5.892,.032,.035]],stone,mobile?4:7)
  fold([[5.876,.013,.02],[5.914,.045,.05],[5.967,.047,.045],[6.002,.003,.004]],bed,mobile?4:6)
  for(const k of sides){
    draw(edge,[k*.057,5.669,.163],[k*.027,5.761,.175],[k*.016,5.69,.188])
    draw(stone,[k*.057,5.84,.159],[k*.071,5.766,.18],[k*.01,5.772,.202],[0,5.818,.196])
    draw(edge,[k*.064,5.729,.185],[k*.055,5.802,.192],[0,5.815,.207],[0,5.748,.207])
  }
}

// Coordinates on the soffit are right, down the device and relief
// towards the floor, in units of the boss radius.
function carving(draw,point){
  function tile(c,points,d=1.1){
    const p=points.map(([x,y,h=d])=>point(x,y,h))
    for(let i=2;i<p.length;i++)draw(c,p[0],p[i-1],p[i])
    const root=point(0,0,.46)
    for(let i=0;i<p.length;i++)draw(bed,p[i],p[(i+1)%p.length],root)
  }
  function crease(a,b,w,d=1.14){
    const [x,y]=a,[u,v]=b,len=Math.hypot(u-x,v-y),r=(v-y)*w/len,h=(x-u)*w/len
    if(mobile){
      draw(edge,point(x+r,y+h,d-.079),point(x-r,y-h,d),point(u-r,v-h,d),point(u+r,v+h,d-.079))
      return
    }
    for(const k of sides)draw(k>0?edge:stone,point(x+k*r,y+k*h,d-.065),point(x,y,d),
      point(u,v,d),point(u+k*r,v+k*h,d-.065))
  }
  function bead(x,y,w,h,d=1.12,m=6){
    const at=t=>point(x+w*Math.cos(t*2*pi),y+h*Math.sin(t*2*pi),d-.12)
    const top=point(x,y,d),root=point(.58*x,.58*y,.44)
    for(let i=0;i<m;i++){
      const a=at(i/m),b=at((i+1)/m)
      draw(i<m/2?stone:edge,a,b,top)
      draw(bed,b,a,root)
    }
  }
  return {tile,crease,bead}
}

// A hollow boss with a narrow, twisted rim and an undercut behind the
// carving. The cusp leaves rise clear of the individual webs.
function wreath(f,r,detail){
  const draw=mouldings(f,26),skin=patch(f,26)
  const point=(x,y,d)=>[r*x,-r*d,r*y]
  const on=(t,r,d)=>point(r*Math.cos(2*pi*t),r*Math.sin(2*pi*t),d)
  const ring=(a,d)=>samples(n,t=>on(t,a,d),true)
  const rows=[ring(.45,-.08),ring(.88,.84)]
  if(!mobile)rows.splice(1,0,ring(.94,.53))
  skin(bed,rows,{wrap:true})
  const foot=point(0,0,.48)
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    draw(hollow,foot,on(t,.88,.84),on(u,.88,.84))
    const a=on(t,.88,.84),b=on(u,.88,.84),c=on(u+.051,.744,1.016),d=on(t+.051,.744,1.016)
    if(mobile){
      draw(edge,a,b,c)
      draw(stone,a,c,d)
    }else{
      const leaf=on(t+.053,1.052,.977)
      draw(edge,a,b,leaf)
      draw(stone,b,c,leaf)
      draw(stone,leaf,c,d)
      draw(edge,a,leaf,d)
    }
  }
  const {crease,bead}=carving(draw,point)
  if(detail==='torse')return
  if(detail==='leaves'){
    for(let i=0;i<5;i++){
      const t=i/5
      const mid=on(t,.62,1.26),base=point(0,0,.94),tip=on(t+.06,.99,.95)
      for(const k of sides){
        const l=on(t+k*.092,.56,1.04)
        draw(stone,mid,base,l)
        draw(k>0?edge:bed,mid,l,tip)
      }
    }
    bead(0,0,.36,.36,1.34)
  }else if(detail==='curl'){
    for(let i=0;i<4;i++){
      const a=i*.25
      const path=[[0,.04],[.12,.49],[.05,.78],[-.02,.85],[-.08,.64],[-.036,.46]]
      let prev
      for(const [t,r] of path){
        const p=[r*Math.cos((t+a)*pi*2),r*Math.sin((t+a)*pi*2)]
        if(prev)crease(prev,p,.129,1.01)
        prev=p
      }
    }
  }else if(detail==='orchard'){
    const w=[[-.67,-.5],[-.45,.6],[0,-.24],[.36,.6],[.65,-.68]]
    w.slice(1).forEach((p,i)=>crease(w[i],p,.115,1.01))
    const p=a=>[.36+.53*Math.cos(a),-.075+.55*Math.sin(a)]
    for(let i=0;i<10;i++)crease(p(i*pi/5),p((i+1)*pi/5),.088,1.06)
  }else{
    // Grouped, bent strokes and scrolled heads read as blackletter
    // in the near field. No speculative expansion of words or initials.
    for(const x of [-.63,-.21,.21,.63]){
      const h=Math.abs(x)>.5?.56:.77
      crease([x,-h],[x,h-.16],.111,1.01)
      crease([x,h-.16],[x+.19,h],.116,1.01)
      crease([x,-h],[x-.16,-h+.147],.11,1.01)
    }
  }
}

// Fields nearest the ridge. The diagonals turn their shields inwards.
// Quarterings are indicated at reading distance. The five centre devices
// remain distinct in outline, from Wydville's open book to Kemp's torse.
function shield({tile,crease,bead},charge,large,supported){
  const points=[[-.61,-.69],[.61,-.69],[.60,.15],[.45,.50],[0,.81],[-.45,.50],[-.60,.15]]
  // In the north of the third bay the angels carry books and caps
  // instead of shields around the Trinity (Hope pl. IX).
  if(charge==='cap'){
    bead(0,-.127,.463,.367,1.22)
    bead(0,.148,.657,.118,1.235)
  }else if(charge==='book'||charge==='clasp'){
    tile(stone,[[-.52,-.4],[.52,-.4],[.52,.41],[-.52,.41]],1.074)
    if(charge==='book')crease([0,-.413],[0,.423],.069,1.121)
    else crease([.24,.05],[.551,.05],.091,1.121)
  }else tile(stone,points,1.09)
  const stroke=(p,q,w=.053)=>crease(p,q,w,1.15)
  const sheaves=(x,r)=>{
    for(const [u,v] of [[-.53,-.61],[.53,-.61],[0,.44]]){
      const a=x+u*r,b=v*.67
      tile(edge,[[a-r*.37,b-.185],[a+r*.37,b-.185],[a+r*.185,b+.038],[a-r*.185,b+.038]],1.132)
      tile(bed,[[a-r*.185,b+.038],[a+r*.185,b+.038],[a+r*.28,b+.16],[a-r*.28,b+.16]],1.123)
      stroke([a,b+.12],[a,b-.19],.029)
    }
  }
  if(charge==='sheaves')sheaves(0,.55)
  if(charge==='pall'||charge==='london'||charge==='bourchier'){
    stroke([0,-.7],[0,.77],.042)
    for(const k of sides){
      if(charge==='london')stroke([-.3-.24*k,-.55],[-.3+.24*k,.34])
      else stroke([-.3-.245*k,-.53],[-.3,-.057])
    }
    if(charge!=='london')stroke([-.3,-.055],[-.3,.51])
    if(charge==='bourchier'){
      stroke([.31,-.67],[.31,.55],.037)
      stroke([0,-.121],[.59,-.121],.037)
      stroke([.057,-.615],[.261,-.224],.049)
      stroke([.352,-.056],[.502,.345],.049)
    }else sheaves(.308,.267)
  }else if(charge==='royal'||charge==='wydville'||charge==='quarter'){
    stroke([0,-.66],[0,.76])
    stroke([-.57,-.12],[.57,-.12])
    if(charge==='wydville')stroke([-.46,.39],[.46,.39])
    if(charge==='royal'){
      for(const k of sides){
        const x=.279*k,y=-.304*k-.12
        for(const h of [-.14,0,.14])stroke([x-.15,y+h],[x+.15,y+h-.035],.034)
        for(const [a,b] of [[-.114,-.102],[.114,-.102],[0,.113]])bead(-x+a,y+b,.074,.11,1.192,4)
      }
    }
  }else if(charge==='cross'){
    stroke([0,-.64],[0,.73],.10)
    stroke([-.58,-.17],[.58,-.17],.1)
  }else if(charge==='saltire'){
    for(const k of sides){
      stroke([-.52*k,-.62],[.422*k,.46])
      stroke([-.515*k,-.27],[-.209*k,-.521])
    }
  }else if(charge==='chevron'){
    for(const k of sides)stroke([k*.55,.29],[0,-.21],.102)
    for(const [x,y] of [[-.34,-.45],[.34,-.45],[0,.43]])bead(x,y,.127,.129,1.18)
  }else if(charge==='wheels'){
    for(const [x,y] of [[-.29,-.32],[.29,-.32],[0,.294]])bead(x,y,.231,.223,1.21)
  }else if(charge==='university'){
    for(const k of sides)tile(edge,[[.36*k,-.34],[0,-.26,1.17],[0,.225,1.17],[.36*k,.149]],1.109)
    for(const [x,y] of [[-.32,-.518],[.32,-.518],[0,.418]])bead(x,y,.14,.084,1.18)
  }else if(charge==='knot'){
    for(const k of sides){
      stroke([-.49*k,-.54],[.419*k,.322],.09)
      stroke([-.47*k,-.56],[-.36*k,.35],.08)
    }
  }
  if(large){
    for(let i=0;i<points.length;i++)stroke(points[i],points[(i+1)%points.length],.046)
    if(charge==='royal'){
      for(const x of [-.45,-.24,0,.24,.45]){
        stroke([x,-.72],[x*1.22,-1.036],.068)
        bead(x*1.22,-1.035,.092,.104,1.225)
      }
      stroke([-.52,-.765],[.52,-.765],.071)
      for(let i=0;i<5;i++){
        const a=i*2*pi/5
        bead(.118*Math.sin(a),-.879+.118*Math.cos(a),.087,.085,1.254)
      }
    }else if(charge==='wydville'){
      for(const k of sides)tile(edge,[[.45*k,-1.015],[0,-.958,1.172],[0,-.689,1.172],[.45*k,-.72]],1.11)
    }else if(charge!=='sheaves'){
      bead(0,-.745,.78,.101,1.21)
      bead(0,-.86,.39,.156,1.221)
    }
  }
  if(supported){
    for(const k of sides){
      const x=k*.784
      // Body, upturned wing or haunch, head and arms gripping the rim.
      tile(stone,[[k*.58,.29],[x,-.34],[k*1.11,.32],[k*.945,.57]],1.015)
      tile(edge,[[x,.35],[k*1.14,-.51],[k*1.24,.035],[k*1.11,.37]],1.071)
      bead(x,-.384,.173,.185,1.15)
      stroke([k*1.02,.166],[k*.59,-.09],.095)
      stroke([x,.276],[k*.525,.421],.071)
      if(charge==='royal')stroke([x,-.479],[x*1.22,-.725],.062)
    }
    if(large&&charge!=='royal')bead(0,.83,.207,.177,1.16)
  }
}

// Keys of the two long oblongs, in order from the west door. See
// especially Hope figs 2–5, which show the direction of the carvings.
function sideKey({tile,bead,crease},bay,k){
  if(bay===0||bay===1&&k<0||bay===3&&k>0){
    const rays=bay===3
    if(rays)for(let i=0;i<18;i++){
      const a=i*pi/9,c=Math.cos(a),s=Math.sin(a)
      crease([c*.48,s*.48],[c*1.18,s*1.18],.046,1.01)
    }
    const count=rays?5:bay===1?3:k>0?6:4
    for(let i=0;i<count;i++){
      const a=i*2*pi/count,c=Math.cos(a),s=Math.sin(a)
      const p=(x,y,d)=>[c*x-s*y,s*x+c*y,d]
      for(const j of sides)
        tile(j>0?edge:stone,[p(0,0,1.18),p(.44,j*.284,1.032),p(.82,0,.995),p(.575,0,1.29)])
      if(!rays)bead(...p(.36,.26).slice(0,2),.13,.127,1.263)
    }
    bead(0,0,.31,.31,1.37,10)
  }else if(bay===4){
    for(const j of sides){
      tile(stone,[[0,-.88,1.259],[j*.493,-.24],[j*.347,.5],[0,.5,1.259]],1.05)
      crease([j*.218,.49],[j*.412,.801],.096,1.048)
      crease([j*.408,.418],[0,.418],.085,1.24)
    }
    crease([0,-.862],[0,.51],.056,1.297)
  }else if(bay===3){
    tile(edge,[[-.69,.285],[.657,.285],[.657,.507],[-.69,.507]],1.05)
    bead(.04,.109,.578,.245,1.27,10)
    bead(-.418,-.194,.199,.24,1.228)
    crease([-.521,.212],[-.461,-.14],.1,1.176)
    crease([-.155,.25],[-.155,-.75],.043,1.154)
    tile(stone,[[-.175,-.654],[.781,-.478],[.369,-.409],[-.16,-.431]],1.08)
    tile(edge,[[-.165,-.483],[.56,-.41],[.205,-.24],[-.165,-.285]],1.08)
  }else if(bay===1){
    bead(0,-.546,.282,.291,1.23)
    tile(stone,[[-.61,-.22],[.61,-.22],[.45,.56],[-.45,.56]],1.098)
    bead(0,.132,.23,.302,1.27,9)
    for(const j of sides)crease([j*.612,-.214],[j*.23,-.414],.103)
  }else{
    for(const j of sides){
      const x=j*.327,y=j>0&&k>0?.052:-.19
      bead(x,.31,.386,.304,1.173,9)
      bead(x,y,.192,.214,1.266,8)
      crease([x,.32],[x*1.8,.15],.11)
      if(k<0)crease([0,-.464],[j*.513,-.684],.134)
      else crease([j*.115,.662],[j*.677,.172],.079)
    }
    if(k<0)bead(0,-.564,.139,.199,1.201)
  }
}

// Hope's indexing. Middle diagonal shields NW, NE, SW, SE give way
// to a ring of words in bays four and five. Side rows run north then
// south, W1 W2 E1 E2 followed by NW1 NE1 SW1 SE1. 'plain' reserves a
// shield when the charge is too small or uncertain to cut credibly.
const axial=['wydville','bourchier','royal','pall','sheaves']
const diagonals=[
  ['chevron','plain','quarter','cross'],
  ['saltire','quarter','chevron','plain'],
  ['plain','plain','plain','quarter']
]
const ends=[
  ['wheels','plain','plain','london','saltire','sheaves','saltire','sheaves'],
  ['cross','london','saltire','university','london','pall','plain','plain'],
  ['knot','wydville','cross','plain','plain','quarter','plain','saltire'],
  ['chevron','chevron','chevron','pall','sheaves','university','saltire','plain'],
  ['sheaves','london','sheaves','pall','cap','clasp','book','cap'],
  ['wheels','london','plain','wydville','pall','plain','university','sheaves'],
  ['plain','chevron','pall','sheaves','university','plain','pall','london'],
  ['knot','university','saltire','sheaves','london','sheaves','plain','plain'],
  ['saltire','pall','saltire','london',null,'chevron'],
  ['plain','plain','wheels','university','plain','plain','london','pall']
]

export function keys(f,bays,middle,outer){
  const groups=new Map(),draw=mouldings(f,26)
  for(const [bay,{x:offset}] of bays.entries()){
    function place([x,y,z],style='leaves',yaw=0,r=.13){
      const id=style+r
      if(!groups.has(id))groups.set(id,{style,r,stations:[]})
      groups.get(id).stations.push({x:x+offset,y,z,yaw})
      if(style!=='torse')return
      const c=Math.cos(yaw)*r,s=Math.sin(yaw)*r
      return carving(draw,(a,b,d)=>[x+offset+c*a+s*b,y-r*d,z-s*a+c*b])
    }
    function arms(p,charge,yaw,held=false){
      if(charge)shield(place(p,'torse',yaw,.153),charge,false,held)
      else place(p,'curl',yaw)
    }
    const key=place(middle(1,1)(0,0),'torse',bay===0?-pi/2:pi/2,.285)
    shield(key,axial[bay],true,bay!==4)
    for(const k of sides){
      for(const t of [0,1]){
        const p=middle(k,k),at=u=>t?p(0,u):p(u,0),yaw=t?k<0?0:pi:k*pi/2
        // Five W-and-O marks in the four eastern bays (Hope p.241).
        const orchard=bay===3&&!t&&k<0
        place(at(.318),orchard?'orchard':bay>2?'leaves':'curl',yaw)
        place(at(.595),bay===4?'leaves':'strokes',yaw,bay===4?.13:.154)
        place(at(.805),bay===0?'strokes':'leaves',yaw)
      }
      for(const i of sides){
        const p=middle(i,k),yaw=Math.atan2(i,k)
        if(diagonals[bay])arms(p(.264,.264),diagonals[bay][(k>0?2:0)+(i>0?1:0)],yaw)
        else place(p(.264,.264),'strokes',yaw,.154)
        for(const t of [0,1]){
          const q=t?(x,z)=>p(z,x):p
          place(q(.433,.174),bay<3?'curl':'leaves',yaw,.096)
          const mark=i<0&&(bay===2&&k<0&&t||bay===4&&k>0&&!t)
          place(q(.794,.49),mark?'orchard':bay===0?'strokes':'leaves',yaw)
        }
        place(p(.603,.603),'strokes',yaw)
      }

      const schedule=ends[2*bay+(k>0?1:0)],a=outer(1,k,1)
      const inserted=bay<2||bay===2&&k>0
      sideKey(place(a(0,0),'torse',k<0?0:pi,.237),bay,k)
      for(const i of sides){
        const p=outer(i,k,1),yaw=i*pi/2,side=i>0?2:0
        arms(p(.254,0),schedule[side],yaw)
        arms(p(.49,0),schedule[side+1],yaw,!inserted)
        if(bay===0&&k>0&&i>0)arms(p(.795,0),'sheaves',yaw,true)
        else place(p(.795,0),bay<2?'leaves':'strokes',yaw)
        place(p(1,0),'leaves',yaw,.096)
        for(const j of sides){
          const q=outer(i,k,j),angle=Math.atan2(i,k*j)
          arms(q(.146,.253),schedule[4+(j*k>0?2:0)+(i>0?1:0)],angle,bay===2&&k<0)
          const mark=bay===3&&k<0&&i>0&&j>0
          if(!bay&&k>0&&i>0&&j>0)arms(q(.474,.54),'knot',angle)
          else place(q(.474,.54),mark?'orchard':bay===0?'leaves':'strokes',angle)
          // Ten later shields inserted between existing leaf bosses.
          // At 3N, 4 and 5 a single block carries the two supporters.
          if(inserted)place(q(.582,.168),'leaves',angle,.096)
          if(!bay&&k>0&&i>0&&j<0)arms(q(.44,1),'wheels',angle)
          else place(q(.44,1),j>0||!bay?'leaves':'curl',angle,.096)
        }
      }
      for(const j of sides){
        const q=outer(1,k,j),mark=bay===1&&k>0&&j>0
        place(q(0,.585),mark?'orchard':bay<2?'leaves':'strokes')
        place(q(0,1),j>0?'leaves':'curl')
      }
    }
  }
  for(const {stations,style,r} of groups.values())repeatRelief(f,stations,g=>wreath(g,r,style))
}
