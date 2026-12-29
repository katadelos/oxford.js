import {hood} from './grandHood.js'
import {pi,tau,row,arc,both,axis,brass,gold,patina,iron,steel,tar,rubber,oak,ash,glass} from './bullnoseMetal.js'

// Stuffed bench on a high wooden seat box. The seams travel over
// both bends, pinching the leather at the front edge and the top roll.
function seat(b,c,[,y,z],back){
  const {panel,frame,hide,side,fluted,small}=c
  const w=side-(small&&!back?.064:.052)
  const h=back?.473:small?.334:fluted?.438:.38
  const width=back?.47:.428
  const base=frame+.055,depth=z+.106-width
  b.box(0,(base+y-.082)/2,z+.106-width/2,w*2-.022,y-.082-base,width,panel)
  b.box(0,y-.141,depth,.688,.142,.015,iron)
  for(const k of both){
    b.ball([k*.322,y-.141,depth-.009],.006,brass)
    b.bar([k*.31,y-.141,depth-.017],[k*.218,y-.141,depth-.017],.006,brass)
  }
  // Each section passes up from the seat tray to the leather and back
  // under, closing the edges with a separate gusset.
  const n=back?16:14
  for(const upright of [false,true]){
    const section=u=>{
      const r=1-u**8,d=.5+.5*Math.cos(pi*n*u)
      const seam=.009*d**4*r+.018*(1-r)
      const corner=.074*Math.abs(u)**8
      const body=upright?[
        [-.08,.211],[-.03,.129+seam],[.01,.124+seam],[h*.31,.12+seam],
        [h*.75,.134+seam],[h-.048,.149+seam],[h-.008,.171+seam],
        [h+.006,.211],[h,.264],[h-.018,.271],[-.08,.22]]:
        [[-.072,.123],[-.006-seam,.122],[-seam,.044],[.002-seam,-.114],
          [-seam,.148-width],[-.012-seam,.106-width],[-.034-seam,.097-width],
          [-.066,.094-width],[-.097,.123-width],[-.102,.161-width],[-.106,.108]]
      return body.map(([v,t])=>[u*w,y+v,z+t-(upright?corner:0),.995-.181*d**6])
    }
    b.sheet(hide,row(n*7,t=>section(2*t-1)),true)
    for(const k of both){
      const outline=section(k)
      b.sheet(hide,[outline,outline.map(()=>[k*w,y+(upright?h*.5:-.056),z+(upright?.164:-.08)])],true)
    }
    b.pipe(row(36,t=>section(2*t-1)[upright?6:5]),.004,hide,7,44)
    if(upright&&!small)for(let i=-7;i<=7;i+=2){
      const p=section(i/8)[3]
      b.turn(p,axis.z,hide,[[-.008,0],[-.006,.008],[.004,.008]],10)
    }
  }
  for(const k of both){
    const x=k*(w-.009)
    b.pipe([[x,y+.024,z-.194],[x,y+.144,z-.153],[x,y+.221,z+.089],[x,y+h-.015,z+.194]],.013,hide)
    b.bar([x,y+.032,z-.178],[x,y+.024,z+.144],.007,brass)
  }
}

function handle(b,k,x,y,z,metal){
  b.turn([k*x,y,z],[k,0,0],metal,[[-.033,.016],[0,.016],[.004,.018],[.008,.016],
    [.009,.009],[.034,.008],[.037,.011],[.041,.011],[.042,0]],14)
  b.pipe([[k*(x+.035),y,z],[k*(x+.041),y-.012,z+.026],[k*(x+.042),y-.01,z+.081]],.007,metal)
  b.ball([k*(x+.042),y-.01,z+.083],.008,metal,10)
  for(const v of both)b.ball([k*(x+.008),y+.013*v,z],.002,iron,7)
}

function sides(b,c){
  const {end,dash,driver,frame,side,panel,lining,metal,small,ghost,open,header,hide}=c
  const [,y,z]=driver,start=z+.279
  const low=frame+.036,rail=small?1.312:open?1.233:1.373
  const corner=ghost?.267:open?.172:.089
  // A single bent waist rail. On the open cars let it dip at the
  // driver and rear doors, then turn round the back of the tonneau.
  const body=open?[
    [dash,side-.038,header+.017],[dash+.069,side-.01,header+.01],
    [dash+.195,side,y+.254],[z-.21,side,y+.211],[z-.032,side,y+.207],[z+.134,side,y+.25],
    [start,side,rail],[start+.104,side,rail-.025],[start+.271,side,rail-.071],
    [start+.466,side,rail-.084],[start+.639,side,rail-.044],[start+.758,side,rail-.019],
    [end-corner-.184,side,rail+.025]]:[[start,side,rail],[end-corner-.206,side,rail]]
  const top=open?rail+.052:rail
  body.push(...row(16,t=>[end-corner+corner*Math.sin(pi*t/2),side-corner+corner*Math.cos(pi*t/2),top]),[end,0,top])
  for(const k of both){
    const skin=body.map(([a,w,h])=>{
      const drop=Math.max(0,Math.min(1,(a-(end-corner))/corner))
      const pt=(t,d,f=1)=>[k*Math.max(0,w-d*(1-drop)),low+t*(h-low),a-d*drop,f]
      return [pt(0,.103,.7),pt(.08,.083),pt(.453,.027),pt(.721,.004),pt(.937,0),
        pt(1,0),pt(1,.032),pt(.885,.035,.77),pt(.301,.077,.61),pt(0,.127,.54)]
    })
    b.sheet(panel,skin.map(r=>r.slice(0,7)))
    b.sheet(hide,skin.map(r=>r.slice(6)))
    b.sheet(iron,skin.map(r=>[r[9],r[0]]))
    for(const [i,r,col] of [[0,.008,panel],[4,.0028,lining],[5,.008,metal],[6,.009,hide]]){
      b.pipe(skin.map(v=>v[i]),r,col,7,76)
    }
    for(let i=0;i<skin.length-1;i+=2){
      b.turn(skin[i][5],axis.y,metal,[[-.007,.006],[.01,.006],[.012,0]],8)
    }
    const cuts=open?[[dash+.143,z+.133,y+.209],[start+.085,start+.671,rail-.08]]:
      [[start+.039,small?start+.61:start+.759,rail]]
    for(const [a,d,h] of cuts){
      for(const sign of both){
        const v=sign<0?a:d
        b.pipe([[k*side,h,v],[k*(side-.006),low+.652*(h-low),v],
          [k*(side-.044),low+.336*(h-low),v-sign*.009],[k*(side-.083),low+.099*(h-low),v-sign*.038],
          [k*(side-.092),low+.05*(h-low),v-sign*.067]],.0039,tar,7,16)
      }
      b.bar([k*(side-.093),low+.05*(h-low),a+.065],[k*(side-.093),low+.05*(h-low),d-.065],.004,tar)
      handle(b,k,side,h-.081,a+.049,metal)
      for(const t of [.272,.823]){
        const x=k*(side-(t<.5?.049:0)),y=low+t*(h-low)
        b.turn([x,y,d-.007],axis.y,panel,[[-.039,.009],[.039,.009]],10)
        b.turn([x,y,d-.007],axis.y,metal,[[.036,.01],[.043,.01],[.044,0]],10)
      }
      // Door cards, with the top of the map pocket standing clear.
      const pocket=[a+.087,(a+d)/2,d-.077]
      b.sheet(hide,pocket.map((v,i)=>[[k*(side-.107),low+.103,v],
        [k*(side-(i===1?.138:.085)),low+(i===1?.241:.283),v]]))
      b.pipe(pocket.map((v,i)=>[k*(side-(i===1?.138:.085)),low+(i===1?.241:.283),v]),.007,hide)
    }
    if(!open){
      b.box(k*(side-.078),frame+.066,(dash+start)/2,.108,.105,start-dash,panel)
      b.box(k*(side-.074),(frame+y)/2,z-.078,.037,y-frame,.641,panel)
      b.pipe([[k*(side-.073),y+.112,z-.353],[k*(side-.073),y+.191,z-.278],
        [k*(side-.073),y+.191,start],[k*(side-.073),y+.071,start]],.009,iron)
    }
  }
}

// Sash bars run to the inside of the frame. At the joint each half
// of the screen has its own beaded edge and the ventilator can pivot.
function screen(b,c){
  const {dash,side,header,metal,ghost,fluted,roof}=c
  const w=side-.019,bottom=header+(fluted?.102:.056)
  const h=fluted?roof-.104:ghost?1.781:1.924
  const rake=ghost?.351:fluted?0:.082
  const p=(x,y,f=0)=>[x,y,dash+.038+(y-bottom)*rake+f]
  const joint=bottom+(h-bottom)*(fluted?.309:ghost?.407:.628)
  const trim=fluted?ash:ghost?metal:iron
  for(const [a,d] of [[bottom,joint],[joint,h]]){
    b.sheet(glass,both.map(k=>[p(k*w,a),p(k*w,d)]))
    for(const v of [a+.007,d-.008]){
      b.bar(p(-w,v),p(w,v),fluted?.018:.009,trim)
      b.bar(p(-w,v,-.01),p(w,v,-.01),.0028,metal)
    }
  }
  if(ghost)b.bar(p(0,joint),p(0,h),.009,metal)
  for(const k of both){
    b.bar(p(k*w,header-.061),p(k*w,h+.025),fluted?.022:.014,trim)
    b.bar(p(k*w,header+.007,.013),p(k*w,h,.013),.004,metal)
    b.bar(p(k*w,bottom),[k*side,bottom-.163,dash+.329],.006,metal)
    for(const y of [bottom,joint,h]){
      const q=p(k*w,y)
      b.turn(q,[k,0,0],metal,[[-.012,.009],[.008,.021],[.015,.021],[.021,.013],[.048,.009],[.054,0]],14)
      for(const d of both){
        const t=p(k*(w+.048),y+d*.025,.018*d)
        b.bar(p(k*(w+.048),y),t,.0045,metal)
        b.ball(t,.006,metal,9)
      }
    }
  }
}

function controls(b,c){
  const {dash,side,header,frame,driver,metal,small}=c
  const [dx,dy,dz]=driver
  const h=header+(c.fluted?.105:.054),w=small?.364:side-.012
  const mid=small?frame+.046:header-.256
  b.box(0,(frame+mid)/2,dash,w*1.839,mid-frame,.059,iron)
  b.box(0,(mid+h)/2,dash+.025,2*w,h-mid,.049,oak)
  // Curly grain, with an eased upper edge and a thin, contrasting fillet.
  b.sheet(oak,row(51,t=>row(32,v=>[(2*v-1)*w,mid+t*(h-mid),dash+.051,
    1+.104*Math.sin(t*83+Math.sin(v*7+t*11))+.052*Math.sin(t*129-v*3)])))
  b.bar([-w,h,dash+.028],[w,h,dash+.028],.015,ash)
  b.bar([-w,h-.026,dash+.052],[w,h-.026,dash+.052],.0036,ash)
  for(const k of both){
    for(const v of [mid+.022,h-.046]){
      b.turn([k*(w-.026),v,dash+.051],axis.z,brass,[[0,.006],[.003,.005],[.004,0]],12)
      b.bar([k*(w-.026)-.003,v,dash+.055],[k*(w-.026)+.003,v,dash+.055],.00071,iron,4)
    }
  }
  if(!small){
    screen(b,c)
    b.box(0,header-.12,dash+.066,.185,.174,.051,oak)
    for(const [x,r] of [[-.321,.037],[-.173,.046],[.211,.038],[.336,.028]]){
      const y=header-.093,z=dash+.054
      b.turn([x,y,z],axis.z,metal,[[0,r+.001],[.019,r+.002],[.023,r-.002],[.023,r-.006]],22)
      b.turn([x,y,z],axis.z,'#ebe2c2',[[.02,r-.004],[.02,0]],28)
      b.turn([x,y,z],axis.z,glass,[[.023,r-.004],[.024,0]],28)
      const pos=(a,d)=>[x+Math.sin(a)*d,y+Math.cos(a)*d,z+.021]
      for(const a of arc(23,t=>t))b.bar(pos(a,.679*r),pos(a,.816*r),.00084,iron,4)
      b.bar([x,y,z+.021],pos(x*9,r*.69),.0013,iron,5)
      b.ball([x,y,z+.022],.0033,patina,8)
    }
  }
  for(const x of [-.19,-.106,.128]){
    const point=[x,header-.193,dash+.053]
    b.turn(point,axis.z,brass,[[0,.021],[.013,.019],[.016,.011],[.016,0]],16)
    b.bar([x,point[1],dash+.067],[x+.019,point[1]+.012,dash+.092],.005,steel)
    b.ball([x+.019,point[1]+.012,dash+.092],.011,iron)
  }
  for(const x of [dx-.12,dx,dx+.11]){
    const pedal=[x,frame+.145,dash+.254]
    b.bar([x,frame+.034,dash+.04],pedal,.011,iron)
    b.turn(pedal,[0,1,1],iron,[[-.005,.032],[.012,.031],[.013,0]],18)
    for(const r of [.011,.022])b.ring([x,frame+.154,dash+.263],[0,1,1],r,.002,rubber,16)
  }
  for(const j of [0,1]){
    const x=side+.047+j*.045,z=dz-.291+j*.106
    const foot=[x,frame+.051,z]
    b.bar(foot,[x-.256,frame+.051,z],.019,iron)
    b.turn(foot,axis.x,iron,[[-.033,.032],[-.011,.041],[.012,.041],[.026,.033],[.026,0]],22)
    b.turn(foot,axis.x,steel,[[.024,.014],[.038,.014],[.038,0]],6)
    b.ring([x+.021,foot[1],z],axis.x,.032,.003,patina,22)
    if(j){
      b.pipe([[x+.013,dy+.13,z+.019],[x+.014,dy+.065,z-.012],
        [x+.012,dy+.021,z-.013],[x,dy+.013,z]],.0047,metal)
      b.bar([x,dy+.17,z+.029],[x,dy+.205,z+.029],.008,brass)
    }
    b.pipe([[x,frame+.051,z],[x,frame+.272,z-.054],[x,dy+.115,z+.029]],.011,steel)
    b.turn([x,dy+.115,z+.029],axis.y,iron,[[0,.012],[.01,.021],[.073,.021],[.077,0]],16)
    b.ring([x,dy+.129,z+.029],axis.y,.021,.002,metal)
  }
}

function tail(b,c){
  const {frame,end,side,panel,metal}=c
  for(const k of both){
    const x=k*(side-.114),v=frame+.207
    b.bar([x,v,end-.086],[x,v,end+.111],.009,iron)
    b.turn([x,v,end+.081],axis.y,panel,[[-.101,.028],[-.083,.047],[.043,.047],[.061,.033],[.072,.031],[.072,0]])
    b.turn([x,v,end+.081],axis.z,metal,[[.015,.039],[.059,.039],[.062,.033],[.057,.031]])
    b.turn([x,v,end+.081],axis.z,'#a71f16',[[.056,.032],[.062,.03],[.069,.021],[.073,0]])
    b.ring([x,v+.044,end+.081],axis.y,.045,.004,brass)
  }
  if(!c.ghost)return
  const hub=[0,1.034,end+.142]
  b.turn(hub,axis.z,steel,[[-.142,.042],[-.104,.042],[-.098,.061],[-.069,.061],[-.058,.027],[.043,.027]])
  for(const k of both){
    b.bar([.268*k,frame+.034,end-.046],hub,.018,iron)
    b.bar([.221*k,frame+.032,end+.078],[.221*k,frame+.193,end+.124],.017,steel)
    b.turn([.221*k,frame+.178,end+.124],axis.y,metal,[[0,.018],[.014,.021],[.014,0]],6)
  }
}

export function coachwork(b,c){
  const {frame,dash,end,side,driver,rear}=c
  b.box(0,frame+.024,(dash+end)/2,2*(side-.09),.046,end-dash,iron)
  for(let i=-15;i<=15;i++){
    const z0=dash+.039,z1=rear[2]-.223
    b.box(i*.026,frame+.052,(z0+z1)/2,.025,.01,z1-z0,oak)
    for(const z of [z0+.035,z1-.035])b.ball([i*.026,frame+.057,z],.002,brass,6)
  }
  seat(b,c,driver,false)
  seat(b,c,rear,true)
  sides(b,c)
  controls(b,c)
  tail(b,c)
  hood(b,c)
  horn(b,c)
  if(c.small)taxiBoard(b,c)
}

// The rubber bulb is just inside the driver's reach. A continuous
// brass tube returns through two turns and a flared bell. No provision
// for an electric horn on these reconstructions.
function horn(b,c){
  const {side,dash,small,driver}=c
  const x=small?.474:side+.121,y=small?1.027:driver[1]+.319,z=dash+.098
  const p=(h,d)=>[x,y+h,z+d]
  const start=p(.046,.239)
  b.turn(start,axis.z,rubber,[[-.024,.012],[-.018,.024],[-.007,.025],[.005,.041],
    [.024,.047],[.061,.048],[.085,.041],[.102,.022],[.106,0]])
  b.ring(p(.046,.272),axis.z,.047,.0017,iron)
  b.turn(start,axis.z,brass,[[-.054,.008],[-.041,.013],[-.031,.014],[-.03,.019],[-.02,.02],[-.018,.009]])
  const coil=row(62,t=>{
    const a=2*tau*t
    return [x+.027*t,.078*Math.cos(a)+y-.032,z-.078*Math.sin(a)]
  })
  b.pipe([p(.046,.19),p(.046,.105),...coil,[x+.027,y+.046,z-.113]],.0086,brass,10,84)
  const bell=[x+.027,y+.046,z-.113]
  b.turn(bell,axis.z,brass,[[-.176,.063],[-.151,.044],[-.112,.026],[-.076,.018],[-.022,.012],
    [.008,.01],[.008,.007],[-.022,.009],[-.076,.015],[-.111,.023],[-.151,.041],[-.176,.061]],38)
  b.turn(bell,axis.z,tar,[[-.096,.023],[-.096,0]],35)
  b.ring([x+.027,y+.046,z-.289],axis.z,.063,.003,gold,44)
  b.bar([small?.35:side-.031,small?y-.023:y-.069,dash+.027],p(-.081,-.056),.011,patina)
  b.bar(p(-.081,-.056),p(.019,-.059),.009,brass)
  b.ball(p(-.081,-.056),.013,brass)
}

function taxiBoard(b,c){
  // The spare casing stands up beside the exposed driver's seat on
  // the opposite running board. The straps wrap the casing rather
  // than passing through its wall.
  const x=-.58,z=c.dash+.308,y=.825
  const at=(d,h,a)=>[x+d,y+h*Math.cos(a),z+h*Math.sin(a)]
  b.turn([x,y,z],axis.x,rubber,row(20,t=>[.053*Math.sin(t*tau),
    .347+.053*Math.cos(t*tau),.89+.079*Math.cos(t*8*tau)]),70)
  for(const d of [-.016,0,.016])b.ring([x+d,y,z],axis.x,.397,.0028,tar,80,5)
  for(const a of [-.74,.75,pi]){
    b.sheet(oak,arc(26,t=>both.map(k=>at(.056*Math.sin(t),.347+.056*Math.cos(t),a+.041*k))),false,true)
    const [u,v,w]=at(-.056,.347,a)
    b.box(u,v,w,.014,.034,.038,patina)
    b.box(u-.007,v,w,.004,.023,.026,oak)
    const mount=a===pi?c.frame:a<0?.888:c.driver[1]
    const near=a<0?c.dash:w
    b.bar([x,v,w],[-.332,mount,near],.008,iron)
    b.bar([x,v,w],[u,v,w],.007,patina)
  }
  b.bar([x,.429,z-.237],[x,.429,z+.237],.017,iron)
  for(const k of both){
    b.bar([x,.429,z+k*.186],[x,c.frame-.193,z+k*.186],.012,iron)
    b.box(k*.393,c.frame+.002,0,.108,.094,3.18,c.colour)
    for(let j=-7;j<=7;j++){
      b.ball([k*.446,c.frame-.003,.204*j],.006,c.colour,7)
    }
    b.pipe([[k*.379,c.frame+.015,1.515],[k*.371,c.frame-.032,1.792],
      [k*.376,c.frame-.145,1.834],[k*.36,c.frame-.159,1.799]],.011,c.colour)
  }
}
