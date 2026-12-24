import {Color} from 'three'
import {site} from '../core/site.js'
import {sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {section,archPath} from '../architecture/profiles.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {galleryBridge} from '../architecture/masonry/galleryBridge.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {armorialShield,scroll} from '../architecture/ornament/heraldry.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'

// Jackson's west elevation no. 7 (1913), Hertford College Magazine
// 2016–17 p.78. Jackson, 16 January 1914, reprinted in College News
// 24 pp.12–13: Clipsham facing, rubbed brick, Castlehill stone, oak
// and lead. Compare Oxford History, Bridge across New College Lane,
// especially the close views of the supporters, date and end shields.
const stone='#d1ba93',light='#e4d2ac',aged='#ad9675',oak='#564138'
const span=Math.hypot(1.62,10.15),seat=.37,end=span/2+seat,landing=1.37,fall=.336
const sill=x=>6.17-Math.max(0,Math.abs(x)-landing)*fall
const eave=x=>sill(x)+2.09
const trim=new Color(light),metal=new Color('#343439')
const bead=[[0,-.02],[0,.034],[.032,.071],[.091,.071],[.112,.037],[.112,-.01]]

function glazing(f,path,z){
  const [[a,b],[,spring]]=path,c=path.at(-1)[0],w=c-a,x=(a+c)/2
  const top=Math.max(...path.map(p=>p[1])),base=path.at(-1)[1]
  if(w<.5){
    diamondQuarries(f,path,{z,pitch:.198})
    return
  }
  const r=w/2-.131
  const draw=mouldings(f,240)
  const line=(p,q,t=.014)=>{
    const d=Math.hypot(q[0]-p[0],q[1]-p[1])
    if(!d)return
    const point=([u,v],k)=>[u+k*t*(q[1]-p[1])/d,v-k*t*(q[0]-p[0])/d,z]
    draw(metal,point(p,-.5),point(q,-.5),point(q,.5),point(p,.5))
  }
  const h=u=>b+(base-b)*(u-a)/w
  for(let i=1;i<6;i++){
    const edge=u=>[u,h(u)+(spring-h(u))*i/5]
    line(edge(a),edge(c),i===5?.023:.013)
  }
  for(const k of [-1,0,1]){
    const u=x+k*r
    line([u,h(u)],[u,spring])
    if(!k)continue
    const v=x+k*w/2
    for(let i=0;i<5;i++){
      const p=t=>[u,h(u)+t*(spring-h(u))/5]
      const q=[v,h(v)+(i+.5)*(spring-h(v))/5]
      line(p(i),q);line(q,p(i+1))
    }
  }
  if(top>spring+.02)diamondQuarries(f,path.slice(1,-1),{z,pitch:.138,gauge:.012})
}

// The foot of each outer light rakes with the stair. The arch spring
// stays level and its continuous moulding terminates on the impost.
function galleryLights(f){
  const openings=[],draw=mouldings(f,600)
  function lightAt(id,x,w,top,arched=true){
    const r=w/2,rise=arched?r:0,y=top-rise
    const head=arched?archPath(x,y,r,r,false,10):[[x-r,y],[x+r,y]]
    const cut=[[x-r,sill(x-r)+.048],...head,[x+r,sill(x+r)+.048]]
    openings.push({id,x,width:w,rise,cut,glaze:glazing})
    section(cut,bead,(...p)=>draw(trim,...p))
    if(!arched)return
    section(archPath(x,y,r+.116,r+.116,false,10),[[0,-.013],[0,.05],[.065,.102],[.076,-.013]],(...p)=>draw(trim,...p))
    f.box(x,top+.102,.059,.123,.205,.135,aged)
  }
  lightAt('central',0,.828,8.486)
  for(const k of sides){
    const side=k<0?'left':'right'
    lightAt(side+'-slit',k*.934,.483,7.923,false)
    for(const [i,u] of [2.033,3.199,4.354].entries())lightAt(side+'-'+(i+1),u*k,.832,eave(u)-.315)
  }
  return openings
}

function hart(g){
  g.slab([[-.31,.146],[-.138,.119],[0,.151],[.138,.119],[.31,.146],[.163,-.087],
    [.096,-.372],[0,-.45],[-.096,-.372],[-.163,-.087]],0,.121,.018)
  for(const k of sides){
    g.tube([[k*.12,.12,.085],[k*.186,.244,.064],[k*.343,.292,.049],[k*.395,.446,.025]],
      .036,{steps:5,scale:t=>1-t*.79})
    g.tube([[k*.208,.24,.061],[k*.17,.422,.031]],.026,{steps:4,scale:t=>1-t*.86})
    g.oval(k*.101,-.039,.135,.034,.023,.022,6)
  }
}

function supporter(f,k){
  // Whiffen's two airborne figures lean inward to the underside of
  // the St Helier shield. Keep the grip and the wing in the body frame.
  const x=.339*k,y=5.672
  figureRelief(f,{x,y,z:.211,scale:.486,lean:k*.723,look:-k*.321,yaw:-k*.346,
    hands:k<0?[[.117,1.051,.226],[.473,1.615,.154]]:[[-.473,1.615,.154],[-.117,1.051,.226]],
    detail:1,colour:light,range:300,compression:.61,bed:.011,
    dress({joint,loft}){
      joint(0,1)
      for(const j of [-1,1]){
        const h=j===k?.048:.271,u=j*.113
        loft([[h,.039,.067,.039,u],[h+.052,.067,.094,.026,u],[h+.11,.049,.051,0,u],
          [h+.219,.059,.061,.012,u]],'white',15)
      }
      loft([[.146,.141,.101],[.257,.134,.117],[.426,.153,.145,.027,k*.078],[.71,.186,.177,.021,k*.039],
        [.996,.181,.144],[1.212,.206,.16],[1.336,.223,.113],[1.456,.064,.066]],'white',42,
        (p,a,i)=>{p[2]+=.022*Math.cos(6*a+.377*i)})
    }})
  const g=carving(f,{x,y,z:.122,colour:light,range:320})
  for(let i=0;i<5;i++)blade(g.child(k*.153,-.145,.01,.391-i*.029,k*(-1.02-i*.191)),
    {width:.3,lobes:1,veins:false,curl:.145})
  scroll(g.child(-k*.166,-.163,.079,.423),{side:k})
  g.tube([[-k*.133,-.172,.133],[-k*.193,-.124,.144],[-k*.228,-.049,.122]],.034)
}

function heraldry(f,west){
  f.part('arms',{kind:'cartouche',x:0,y:5.618,z:.168,width:1.741,height:1.199,depth:.333})
  const g=carving(f,{y:5.823,z:.127,colour:light,range:330})
  g.block(0,0,-.144,.564,.611,.158,.031)
  const charges=west?[{kind:'pale',width:.029},{kind:'fess',width:.03},
    ...[1,-1].map(k=>({kind:hart,x:k*.227,y:k*.231,size:.32})),
    ...[-1,1].map(k=>({kind:'mullet',x:-.243,y:k*.324,size:.128}))]:
    [{kind:'fess',width:.221},...[-1,0,1].map(k=>({kind:'mullet',x:k*.283,y:.303,size:.177}))]
  armorialShield(f,{y:5.814,z:.178,size:.456,colour:light,range:320,charges})
  g.block(0,.251,.042,.318,.063,.109,.01)
  for(let i=-2;i<=2;i++)g.oval(i*.077,.305,.081,.047,.045,.059,7)
  for(const k of sides){
    scroll(g.child(.279*k,.036,0,.397,0),{side:k})
    for(let j=0;j<3;j++)blade(g.child(.126*k,-.225,0,.351,k*(2.16+.414*j)),{curl:.302,lobes:2,veins:false})
    if(!west)continue
    supporter(f,k)
    const x=k*.938
    f.box(x,5.822,.042,.391,.458,.094,stone)
    const lettering=(text,y,height)=>inscription(f,{text,x,y,height,z:.094,colour:'#a79171',range:135})
    lettering(k<0?'HENRICVS':'A D',5.891,.05)
    lettering(k<0?'BOYD':'1913',5.803,.061)
    if(k<0)lettering('PRINCIPALIS',5.738,.036)
    armorialShield(f,{x:k*4.56,y:4.572,z:.018,size:.39,range:350,colour:light,
      charges:k<0?[{kind:hart,size:.819}]:[-1,0,1].map(i=>({kind:'mullet',x:i*.266,y:.212,size:.217}))})
  }
}

function front(f,west){
  const draw=mouldings(f,720),columns=[]
  function course(y,path){
    section(path.map(x=>[x,y(x)]),[[-.096,-.014],[-.096,.085],[-.068,.138],
      [-.038,.138],[-.023,.104],[.011,.143],[.063,.143],[.072,-.008]],(...p)=>draw(trim,...p))
  }
  course(sill,[-end,-landing,landing,end])
  for(const k of sides){
    course(x=>eave(x)-.112,k<0?[-end,-landing]:[landing,end])
    for(const u of [2.61,3.781,4.987]){
      const x=k*u,h=sill(u)+.65
      f.box(x,h,.036,.201,1.232,.108,stone)
      for(let i=-2;i<=2;i++)f.box(x+i*.04,h,.093,.017,1.173,.021,light)
      f.box(x,h+.613,.055,.261,.107,.151,light)
    }
    for(const u of [.578,1.286]){
      const x=k*u
      columns.push({x,z:.126})
      f.box(x,6.155,.117,.294,.13,.343,light)
      f.box(x,5.916,.07,.241,.449,.229,stone)
      const g=carving(f,{x,y:6.084,z:.175,colour:light,angle:pi,range:390})
      for(let i=-2;i<=2;i++)blade(g.child(0,0,0,.434-.064*Math.abs(i),i*.183),
        {width:.206,curl:.14,lobes:3,veins:false})
    }
    for(const [y,w,h,c] of [[8.043,.937,.131,light],[8.151,.953,.076,aged],[8.236,1.022,.104,light]])
      f.box(k*.929,y,.129,w,h,.359,c)
    const rake=samples(14,t=>[k*(.32+1.167*t),8.901-.63*t*t*(3-2*t)])
    section(k<0?rake.reverse():rake,[[-.08,-.032],[-.08,.067],[-.046,.145],[.05,.145],
      [.093,.176],[.116,-.23]],(...p)=>draw(trim,...p))
    scroll(carving(f,{x:k*.335,y:8.714,z:.052,size:.891,colour:light,range:460}),{side:k})
    // The impost and oak ties span the full width of the gallery.
    if(!west)continue
    for(let i=0;i<7;i++){
      const x=k*(1.46+i*.596)
      f.box(x,eave(x)-.093,-1.44,.103,.136,2.358,oak)
    }
    f.box(k*(span/2-.022),2.673,-1.44,.283,.337,2.89,stone)
  }
  repeatRelief(f,columns,g=>{
    revolve(g,trim,[[6.219,.127],[6.25,.127],[6.27,.093],[6.297,.108],[6.323,.087],
      [7.776,.072],[7.814,.094],[7.849,.088],[7.927,.128],[7.981,.134]],
      {steps:12,creases:[1,2,4,5,7,8],range:440,caps:true})
    for(const k of [-1,0,1])blade(carving(g,{x:k*.072,y:7.797,z:.069,
      colour:light,size:.137,angle:-k*.244,range:240}),{lobes:1,curl:.33,veins:false})
  })
  f.box(0,8.794,.095,.154,.498,.223,light)
  f.box(0,9.003,.109,.304,.08,.245,stone)
  const crest=carving(f,{y:9.014,z:.071,colour:light,range:600})
  for(let i=-3;i<=3;i++)blade(crest.child(0,0,0,.296,i*.269),{width:.317,curl:.224,veins:false})
  heraldry(f,west)
}

export function hertfordBridge(){
  // Preserve the January 1914 crossing between (607.68,35.10) and
  // (609.30,45.25). Local +Z looks west towards Catte Street.
  const s=site(0,0,608.49,40.175,Math.atan2(10.15,1.62))
  galleryBridge(s,{id:'hertford/bridge',period:1914,span,depth:2.88,seat,thickness:.247,
    source:'Jackson west elevation no. 7 (1913), Hertford College News 24 pp.12–13, Oxford History Hertford Bridge, OS 25-inch, EA DSM.',
    inferred:'Skew seats, tread heights, east ornament, heraldic charges and drapery.',
    wall:material('ashlar',stone),lining:light,rise:2.29,crown:4.87,landing,fall,
    level:5.489,steps:10,tread:'#71685f',bricks:['#985039','#a45a43','#954532','#a44e35'],
    ring:{bed:.343,stones:31,joint:new Color(aged),
      profile:[[0,-.026],[0,.048],[.068,.048],[.105,.021],[.121,.006],
        [.133,.03],[.327,.03],[.341,.014],[.352,.03],[.516,.03],[.527,.022],
        [.554,.067],[.611,.067],[.638,.022],[.638,-.014]]},
    roof:[[-end,eave(end)],[-landing,eave(landing)],[0,8.963],[landing,eave(landing)],[end,eave(end)]],
    lights:galleryLights,decorate:front})
}
