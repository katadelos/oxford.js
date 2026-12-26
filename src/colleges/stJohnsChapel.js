import {Color} from 'three'
import {building} from '../architecture/building.js'
import {face} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {mouldings} from '../architecture/nearby.js'
import {profile} from '../architecture/geometry/moulding.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {piercedTracery,roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {stagedTower} from '../architecture/roofs/tower.js'
import {finial} from '../architecture/roofs/crowns.js'
import {downpipe,tiles} from '../architecture/roofs/rainwater.js'
import {carving,leaf} from '../architecture/ornament/relief.js'
import {carvedFace,shield,inscription} from '../architecture/ornament/sculpture.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {portals} from '../architecture/portal.js'
import {westBelt,westString} from './stJohnsFront.js'
import {ivy} from '../landscape/shoots.js'

const P=Math.PI,D=[-1,1],stone='#cdb890',trim='#ddcba8',shade='#a48b68'
const wall=material('ashlar',stone),pale=new Color(trim),lead=new Color('#68676a')
const drip=profile(-.01,-.087).projection(.075).ovolo(.061,.046).astragal(.021)
  .fillet(.045).weather(.136,.051).points

// The hall keeps a single clear opening. Its fine iron grid rises into
// a fan. Opposite it, three stone heads carry two cinquefoils, with the
// central branch dividing again below the apex (Commons, front quadrangle).
function glazing(g,chapel){
  const width=chapel?2.94:2.42,height=5.66,rise=chapel?1.79:1.46
  const r=width/2-.136,spring=height-rise,holes=[]
  const cut=(mouth,maxBevel=.022)=>holes.push({mouth,maxBevel})
  const draw=mouldings(g,420)
  if(chapel){
    const step=.912,rad=.404
    for(const i of [-1,0,1]){
      const x=i*step
      cut([[x-rad,.135],...cuspedHead(x,3.7,rad,.529,5),[x+rad,.135]])
      const bow=archPath(x,3.7,rad+.034,.569,true)
      section([[x-rad-.034,.13],...bow,[x+rad+.034,.13]],
        [[-.021,.014],[-.012,.044],[.009,.053],[.023,.016]],(...q)=>draw(pale,...q))
    }
    for(const k of D){
      const x=k*step/2
      cut(roundel(x,4.601,.388,5))
      cut([[.038,4.735],[.056,5.155],[.395,5.071],[.164,4.924]].map(([u,y])=>[u*k,y]),.009)
      cut([[.856,4.68],[.882,4.302],[1.167,4.103],[1.06,4.417]].map(([u,y])=>[u*k,y]),.009)
    }
    cut([[-.257,5.265],[0,5.462],[.257,5.265],[0,5.194]],.013)
  }else{
    const a=archPath(0,spring,r,rise-.14,true,24)
    cut([[-r,.14],...a,[r,.14]])
    const bar=path=>section(path,[[-.012,-.088],[.012,-.088]],(...q)=>draw(lead,...q))
    for(let i=1;i<8;i++){
      const x=(i/4-1)*r
      bar([[x,.14],[x,spring]])
    }
    for(let i=1;i<=14;i++){
      const y=.14+(spring-.14)*i/14
      bar([[-r,y],[r,y]])
    }
    for(let j=1;j<=3;j++)bar(a.map(([x,y])=>[x*j/4,spring+(y-spring)*j/4]))
    for(let i=4;i<a.length-1;i+=4)bar([[0,spring],a[i]])
  }
  piercedTracery(g,{width,height,spring,rise,holes},{stone,trim,wall,
    glass:chapel?'#443e4a':'#384348',pitch:chapel?.203:0})
}

function light(order,f,x,id,chapel){
  const width=chapel?2.94:2.42,rise=chapel?1.79:1.46,height=5.66,sill=2.78
  f.opening({id,x,y:sill+height/2,width,height,rise,kind:'tracery',lights:chapel?3:1,bars:0},
    ()=>order.repeat(f,x,sill,0,['glazing',chapel],g=>glazing(g,chapel)))
  const spring=sill+height-rise
  order.label(f,{x,spring,width:width+.208,rise:rise+.106,stops:false})
  for(const k of D){
    const u=x+k*(width/2+.178)
    order.repeat(f,u,spring,0,['stop',k],g=>{
      carving(g,{colour:trim}).block(0,-.046,0,.182,.164,.148,.021)
      carvedFace(carving(g,{y:-.14,z:.147,size:.281,colour:trim}),{gaze:-.016*k})
    })
  }
  f.moulding({y:sill-.101,from:x-width/2-.15,to:x+width/2+.15,profile:drip,colour:trim})
}

// Above the passage the shadow of the little segmental hood crosses
// the shield. Its lower apron hangs free above the lamp bracket.
function timepiece(f){
  const y=6.81,r=.595,gold='#ebc374',dark='#384256'
  f.part('clock',{kind:'clock',x:0,y,width:2.11,height:3.97,projection:.51})
  f.box(0,y,.111,1.759,2.528,.237,wall)
  for(const k of D){
    f.box(.847*k,y,.222,.126,2.266,.134,trim)
    for(const v of [y-1.02,y+.964])f.box(.847*k,v,.252,.191,.118,.199,trim)
  }
  for(const v of [5.3,5.6,7.925,8.143])f.moulding({from:-1.046,to:1.046,y:v,z:.204,profile:drip,colour:trim})
  const arc=samples(24,t=>[2*t-1,8.167+.573*4*t*(1-t)])
  const draw=mouldings(f,520)
  section(arc,[[-.055,.188],[-.055,.315],[-.019,.314],[.038,.385],[.088,.385],[.125,.295],[.125,-.017]],(...p)=>draw(pale,...p))
  stoneTrace(draw).plane(new Color(shade),.185,arc)
  for(const k of D)for(let i=0;i<5;i++){
    leaf(f,{x:k*(.125+i*.147),y:5.17+i*.016,z:.212,angle:k*(2.46-.167*i),size:.314-.019*i,colour:trim})
    leaf(f,{x:k*(.104+i*.144),y:7.67+.036*i,z:.242,angle:k*2.9,size:.249-.025*i,colour:trim})
  }
  shield(f,{y:8.51,z:.376,size:.555,colour:trim})
  f.cyl(0,y,.321,r+.098,r+.098,.196,trim,48,0,P/2)
  f.cyl(0,y,.421,r,r,.046,dark,48,0,P/2)
  const dial=carving(f,{y,z:.454,colour:gold})
  for(const a of [.389,.594])dial.tube(samples(48,t=>[a*Math.sin(2*P*t),a*Math.cos(2*P*t),0],true),.016,{loop:true})
  for(const [i,text] of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].entries()){
    const a=i*P/6
    inscription(f,{text,x:.418*Math.sin(a),y:y+.418*Math.cos(a),z:.459,height:.147,advance:.64,angle:-a,colour:gold})
  }
  for(const [u,v] of [[-.372,.334],[-.122,.324]])dial.tube([[0,0,.025],[u,v,.025]],.027)
  dial.oval(0,0,.046,.052,.052,.034)
  const darkIron='#374047'
  ironBar(f,[[0,3.884,.014],[0,4.394,.511],[0,4.394,.878]],{up:[1,0,0],colour:darkIron})
  const lamp=face(f,0,.866)
  lamp.cyl(0,4.105,0,.288,.18,.473,{gas:'#f1de9c'},4,0,0,P/4)
  for(const k of D)for(const j of D)ironBar(lamp,[[k*.128,3.863,j*.128],[k*.209,4.339,j*.209]],{colour:darkIron})
  lamp.cyl(0,4.423,0,.042,.347,.193,darkIron,4,0,0,P/4)
  lamp.cyl(0,3.853,0,.204,.198,.029,darkIron,4,0,0,P/4)
  finial(lamp,{y:4.519,radius:.055,height:.144,colour:new Color(gold)})
}

// Three open slits to each cant of the bellcote. Daylight through
// these is particularly visible from the lawn at the SW corner.
function bellcote(p){
  const paint=new Color('#e5dfcf')
  function panel(g,{width:w,y,top}){
    const trace=stoneTrace(mouldings(g,1380)),cuts=[]
    for(const i of [-1,0,1]){
      const x=i*w*.259,r=.101*w
      cuts.push([[x-r,y+.062],...cuspedHead(x,top-.337,r,.123),[x+r,y+.062]])
      cuts.push(roundel(x,top-.121,.085,4))
    }
    const box=[[-w/2,y],[-w/2,top],[w/2,top],[w/2,y]]
    for(const z of [0,-.071])trace.plane(paint,z,box,cuts)
    for(const cut of cuts)trace.bevel(paint,cut,0,cut,-.071)
    const pier=face(g,-w/2,0)
    pier.cyl(0,(y+top)/2,0,.084,.079,top-y,paint,8)
    finial(pier,{y:top+.083,height:.526,radius:.08,colour:paint})
  }
  return stagedTower(p,{x:21.35,z:-20.5,curb:{bottom:12.3},
    stages:[{y:13.49,top:14.17,radius:1.08,panel:(g,{bearing,width})=>{
      g.box(0,13.83,-.046,width,.68,.092,lead)
      if(Math.abs(Math.sin(bearing))>.1)return
      g.box(0,13.802,.008,.684,.536,.043,'#37393c')
      for(let i=0;i<6;i++)g.box(0,13.574+i*.093,.041,.68,.041,.082,lead)
    }},{y:14.323,top:15.547,radius:1.079,panel,colour:paint}],
    crown:{section:[[15.733,1.177],[15.824,1.169],[16.13,.886],[16.47,.655],[16.87,.436],[17.31,.269],[17.664,.155]]},
    terminal(g,y){
      finial(g,{y,height:.919,radius:.156,colour:lead})
      // The vane has a clear eye in its flag. The star stands on the
      // spindle above it, clear of the ridge in the Front Quad view.
      const h=face(g,0,0,.192),pole=y+1.625
      carving(h,{colour:lead,range:1550}).tube([[0,y+.693,0],[0,pole+.41,0]],.024)
      const cut=stoneTrace(mouldings(h,1550)),gilt=new Color('#e7c672')
      const flag=[[0,-.152],[.567,-.152],[.567,.149],[0,.149]].map(([u,v])=>[u,pole+v])
      const eye=roundel(.36,pole,.104)
      const tail=[[-.477,pole],[-.256,pole+.082],[-.256,pole+.022],[0,pole+.022],[0,pole-.022],[-.256,pole-.022],[-.256,pole-.082]]
      const star=samples(16,(t,i)=>{
        const r=i%2?.051:.145
        return [r*Math.sin(2*P*t),pole+.408+r*Math.cos(2*P*t)]
      },true)
      for(const z of [-.013,.013]){
        cut.plane(lead,z,flag,[eye])
        cut.plane(gilt,z,star)
        cut.plane(gilt,z,tail)
      }
      for(const path of [flag,eye,star,tail])cut.bevel(lead,path,-.013,path,.013)
    }})
}

function skyline(p){
  const tower=bellcote(p)
  const {panels}=roofPlanes(p,{wings:[{width:53.4,x:22.7,z:-20.5,depth:11,y:9.07,rise:4.41}],
    openings:[{plan:tower.plan,upstand:.142}],colour:'#716c67',thickness:.094})
  const draw=mouldings(p,420),edge=new Color('#504d4a')
  for(const vertices of panels)for(let y=9.21;y<13.48;y+=.168){
    const crossings=[]
    for(const [i,[x,h,z]] of vertices.entries()){
      const [u,v,w]=vertices.at(i-1)
      if((v>y)===(h>y))continue
      const t=(y-h)/(v-h)
      crossings.push([x+t*(u-x),y+.002,z+t*(w-z)])
    }
    if(crossings.length===2){
      const [a,b]=crossings
      draw(edge,a,b,[b[0],y+.019,b[2]],[a[0],y+.019,a[2]])
    }
  }
  for(const [l,r] of [[-4,20.27],[22.43,49.4]])tiles(p,{path:[[l,13.48,-20.5],[r,13.48,-20.5]],colour:lead})
  // An offset louvred hatch above the raised battlement.
  const hatch=face(p,17.1,-17.61)
  hatch.box(0,11.84,-.698,.977,1.553,1.424,lead)
  hatch.box(0,12.64,-.723,1.084,.104,1.662,lead)
  hatch.box(0,12.153,.024,.743,.516,.031,'#393b3c')
  for(let i=0;i<6;i++)hatch.box(0,11.953+.082*i,.064,.795,.043,.079,lead)
}

export function johnsChapel(p){
  const order=gothicOrder(p,{stone,trim,edge:shade})
  // 1898, before the 1935 changes to the screen. The end gable is
  // read from the street rather than extrapolating the Hall windows.
  function range(id,left,right){
    const x=(left+right)/2,width=right-left,gate=id==='screens'
    const model=building(face(p,x,-15),{id:'st-johns/'+id,period:1898,width,depth:11,eaves:9.07,wall,
      source:"HE 1046649. SJC Front Quad panorama. Wikimedia Commons St John's College front quadrangle and St John's Front Quad, view to NE. OHC POX0131339 and POX0594048 for west end.",
      inferred:'North windows visible between later ranges, west gable proportions, east tracery, colour of glass, clock carving and bellcote profiles.'})
    if(!gate){
      const k=id==='hall'?-1:1
      p.box(x-k*facingDepth/2,3.76,-20.5,width-facingDepth,10.62,11-2*facingDepth,wall)
      p.block(x,-20.5,width,11)
    }
    const front=model.elevation('front',face(p,x,-15),{base:-1.55,skin:!gate})
    const back=model.elevation('north',face(p,x,-26,P),{base:-1.55,skin:!gate})
    for(const f of [front,back])f.moulding({y:9.07,profile:drip,colour:shade})
    return {front,back,model,x}
  }
  const hall=range('hall',-4,20),chapel=range('chapel',22.7,49.4),screens=range('screens',20,22.7)
  const gate=screens.front
  portals({stone,trim})(gate,{id:'passage',width:1.94,height:2.644,spring:2.256,depth:11})
  for(const k of D){
    gate.box(k*1.16,.711,-5.5,.38,3.866,11,wall)
    gate.block(k*1.16,-5.5,.38,11)
  }
  gate.box(0,5.857,-5.5,2.7,6.426,11,wall)
  gate.part('bellcote',{kind:'tower',x:0,y:15.966,width:2.685,height:7.47})
  timepiece(gate)
  const piers=[{top:.641,width:.782,depth:.773},{top:3.906,width:.607,depth:.631,weather:.561},
    {top:8.435,width:.568,depth:.351,weather:.431}]
  for(const k of D){
    const f=k===1?gate:screens.back
    order.label(f,{width:2.644,spring:3.211,drop:.74})
    const h=k===1?hall.front:hall.back,c=k===1?chapel.front:chapel.back
    const local=(b,u)=>k*(u-b.x)
    for(const [b,g,axes] of [[hall,h,k===1?[6.46,10.15,13.84,17.53]:[13.84,17.53]],
        [chapel,c,k===1?[25.413,30.47,35.527]:[25.413,30.47]]]){
      axes.forEach((x,i)=>light(order,g,local(b,x),'bay-'+i,b===chapel))
      const bearing=b===hall?[8.3,11.99,15.69,19.405]:[23.295,27.943,33,38.054]
      const positions=bearing.filter(x=>k>0||x>10&&x<32).map(x=>local(b,x))
      const ids=order.buttresses(g,{axes:positions,base:-.83,stages:piers})
      g.moulding({around:ids,mitres:b===hall?[0,0]:k===1?[0,1]:[1,0],y:.484,profile:drip,colour:shade,
        stopAt:g===hall.front?[{x:-4.125,width:1.816}]:[]})
    }
    const plane=face(p,22.7,k===1?-15:-26,k===1?0:P)
    for(const x of [12.465,19.977,22.756,32.436])if(k>0||x!==32.436){
      const u=k*(x-22.7)
      downpipe(plane,{path:[[u,9.564,.258],[u,8.762,.258],[u,8.579,.149],[u,.681,.149],[u,.45,.281]]})
    }
    const run=(a,b,count)=>order.battlement(plane,{from:[a,9.07],to:[b,9.07],count,low:1.108,high:1.737,fraction:.613,trim:shade})
    if(k===1){
      run(-26.7,-8.86,11)
      run(-2.4,26.7,18)
      const points=[[-8.86,9.07],[-8.86,10.178],[-7.953,10.178],[-7.953,10.827],
        [-6.49,10.827],[-6.49,11.477],[-5.011,11.477],[-5.011,10.827],[-3.54,10.827],
        [-3.54,10.178],[-2.4,10.178],[-2.4,9.07]]
      const draw=mouldings(plane,1350),trace=stoneTrace(draw)
      for(const z of [0,-.34])trace.plane(new Color(stone),z,points)
      section(points.slice(1,-1),[[0,-.34],[.06,-.37],[.084,.044],[0,.044],[0,0]],(...q)=>draw(new Color(shade),...q))
    }else run(-26.7,26.7,33)
  }
  const west=hall.model.elevation('street',face(p,-4,-20.5,-P/2),{width:11,base:-1.55,top:13.48})
  const east=chapel.model.elevation('east',face(p,49.4,-20.5,P/2),{width:11,base:-1.55,top:13.48})
  for(const f of [west,east]){
    gableFace(f,{width:11,base:-1.55,eaves:9.07,rise:4.41,wall})
    const draw=mouldings(f,1360)
    section([[-5.5,9.07],[0,13.48],[5.5,9.07]],[[0,-.26],[.151,-.286],[.192,.078],[.046,.108],[0,0]],(...q)=>draw(pale,...q))
  }
  for(const y of [.53,3.98,7.29])west.moulding({y,profile:y===3.98?westBelt:westString,colour:'#dac6a2',range:910})
  for(const [i,x] of [-1.988,1.988,0].entries()){
    const attic=i===2,y=attic?9.12:5.682
    west.opening({id:'upper-'+i,x,y,width:1.622,height:2.062,lights:2,rows:4,bars:0,kind:'square'})
    order.label(west,{x,spring:y+1.142,width:1.927,drop:.313})
    if(!attic)west.opening({id:'lower-'+i,x,y:2.212,width:1.622,height:2.282,lights:2,rows:4,bars:1,kind:'square'})
  }
  const design={lights:Array.from({length:7},()=>({tiers:[{head:4.248,rise:.546,cusps:5},{rise:.603,cusps:3}]}))}
  order.window(east,{id:'east-light',sill:3.167,width:6.32,height:7.238,rise:2.528,design,pitch:.245})
  order.label(east,{spring:7.877,width:6.536,rise:2.661})
  east.moulding({from:-3.435,to:3.435,y:3.066,profile:drip,colour:trim})
  east.moulding({mitres:[1,1],y:.484,profile:drip,colour:shade})
  east.box(0,13.943,0,.129,1.182,.149,trim)
  east.box(0,14.182,0,.798,.12,.147,trim)
  portals({stone,trim})(hall.front,{id:'corner-door',x:-4.125,width:1.391,height:2.476,spring:2.195})
  ivy(hall.front,[[.207,3.76,.433,1.718,3.978],[2.213,1.338,.382,2.143,1.453],[8.517,3.188,.325,.61,3.355],
    [1.187,.812,.473,.543,.971],[7.988,.976,.16,.414,1.19]])
  ivy(chapel.front,[[-8.712,3.547,.279,.973,3.454],[-5.325,1.519,.103,2.516,1.148],[-4.76,.636,.114,.497,.763],[-8.437,1.008,.246,.52,1.134],[1.653,2.113,.19,.753,2.238]])
  for(const [x,z] of [[-8.723,.36],[-4.854,.22],[1.603,.237]]){
    const stem=face(chapel.front,x,z)
    stem.beam(0,-.313,0,.148,1.537,.027,.072,'#66513e')
    for(const k of D)stem.beam(.148,1.537,.027,k*.582,2.093,0,.04,'#66513e')
  }
  skyline(p)
  order.finish()
}
