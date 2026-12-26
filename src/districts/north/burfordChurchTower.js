import {Color} from 'three'
import {face,pi,sides,gilt,iron} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {clock} from '../../architecture/clock.js'
import {archPath,section} from '../../architecture/profiles.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {carving} from '../../architecture/ornament/relief.js'
import {vane} from '../../architecture/roofs/crowns.js'
import {ash,dress,edge,grey,pale,bed,range,recess,step} from './burfordChurchFabric.js'

// The zigzag turns over a round order on the west door and older tower
// stage. Beaks interpreted from NHLE 1053287 and St John, Burford,
// West door.JPG. Individual weathered heads unresolved.
function norman(f,spring,r,n,beaks){
  const head=archPath(0,spring,r,r,false,n),draw=mouldings(f,430)
  section(head,[[0,-.011],[0,.125],[.048,.179],[.162,.196],[.22,.158],
    [.228,.201],[.267,.24],[.359,.204],[.367,.156],[.429,.122],[.429,-.03]],
    (...p)=>draw(pale,...p))
  for(let i=0;i<2*n;i++){
    const pt=(j,d,z)=>[-Math.cos(pi*j/(2*n))*(r+d),spring+Math.sin(pi*j/(2*n))*(r+d),z]
    const a=i%2?.25:.367,b=.617-a
    for(const k of sides)draw(k>0?pale:bed,pt(i,a,.308),pt(i+1,b,.308),
      pt(i+1,b+.059*k,.2),pt(i,a+.059*k,.2))
    if(beaks&&!(i%2)){
      const brow=pt(i+1,.158,.281),bill=pt(i+1,-.071,.225)
      for(const k of sides){
        const side=pt(i+1+k*.884,.131,.159)
        draw(pale,bill,brow,side)
        draw(bed,side,brow,pt(i+1,.217,.142))
        const eye=pt(i+1+k*.339,.139,.245)
        draw(bed,pt(i+1+k*.471,.117,.232),pt(i+1+k*.198,.158,.259),pt(i+1+k*.219,.112,.264))
        draw(pale,eye,pt(i+1+k*.259,.19,.263),pt(i+1+k*.553,.142,.237))
      }
    }
  }
}

export function westDoor(f){
  const y=step(f,0,2.56),spring=2.139
  recess(f,'norman-door',0,y,2.131,spring+1.0655-y,1.0655,
    {pointed:false,colour:'#46392b'})
  norman(f,spring,1.173,22,true)
  for(const k of sides){
    for(const x of [1.155,1.436,1.655]){
      f.cyl(x*k,spring/2,.143,.096,.115,spring,dress,10)
      f.cyl(x*k,spring-.114,.156,.186,.102,.193,grey,8)
      f.box(x*k,spring,.14,.337,.095,.329,dress)
    }
    // Walker POX0063327, two branching hinge straps to each leaf.
    for(const h of [.81,1.943]){
      f.box(.555*k,h,-.097,.963,.066,.058,iron)
      const g=carving(f,{y:h,z:-.081,colour:'#262422',range:130})
      for(const j of sides){
        for(const [x,s] of [[.976,1.32],[.544,.884]]){
          const shoot=[[0,0],[.122,.029],[.207,.111],[.213,.189],[.156,.218],
            [.113,.191],[.118,.153],[.143,.149]]
          g.tube(shoot.map(([u,v])=>[k*(x-u*s),j*v*s,0]),.018,{steps:4})
          g.slab([[x-.197*s,.088*s],[x-.304*s,.098*s],[x-.337*s,.067*s],[x-.237*s,.061*s]]
            .map(([u,v])=>[k*u,j*v]),-.012,.027)
        }
        g.tube([[.302*k,0,0],[.21*k,j*.044,0],[.166*k,j*.12,0],[.112*k,j*.095,0]],.019,{steps:4})
      }
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*.155,v=spring+Math.sqrt(1.0655**2-x*x)
    f.box(x,(v+y)/2,-.111,.009,v-y,.039,iron)
  }
}

function lower(f){
  const y=10.992,draw=mouldings(f,660)
  for(const k of sides){
    recess(f,'arcade-'+k,1.735*k,y,.609,1.635,.311,{pointed:false,colour:'#a99e87'})
    recess(f,'outer-arcade-'+k,2.923*k,y,.663,1.635,.329,{pointed:false,colour:'#b3a388'})
    f.cyl(k*1.236,14.469,.036,.164,.164,.101,'#433f35',12,0,pi/2)
  }
  recess(f,'norman',0,y,1.392,2.253,.696,{pointed:false,colour:'#363936'})
  norman(f,y+1.557,.763,13,false)
  for(const k of sides){
    const head=archPath(k*.292,y+1.34,.241,.25,false,9)
    section([[k*.292-.241,y],...head,[k*.292+.241,y]],
      [[0,-.127],[0,.021],[.099,.071],[.152,.042],[.152,-.129]],(...p)=>draw(pale,...p))
  }
}

function cornice(f){
  f.box(0,23.64,-.135,8.16,1.08,.311,ash)
  f.box(0,23.211,-.068,8.18,.213,.531,edge)
  f.box(0,24.229,-.116,8.354,.163,.534,dress)
  const draw=mouldings(f,680)
  for(let j=0;j<15;j++){
    const x=(j-7)*.531
    for(const k of sides)draw(pale,[x-.266,23.517,.035],[x+.266,24.018,.035],
      [x+.266,24.018+k*.082,.112],[x-.266,23.517+k*.082,.112])
    f.box(x-.249,23.774,.057,.062,.693,.109,dress)
  }
}

function belfry(order,f){
  const y=16.235
  order.window(f,{id:'bell',x:0,sill:y,width:2.184,height:4.617,rise:1.429,
    pitch:0,glass:'#222324',design:{mullion:.125,lights:[
      {rise:.626,cusps:3},{weight:.572,blind:true,rise:.629},{rise:.626,cusps:3}]}})
  order.label(f,{width:2.313,spring:19.423,rise:1.593,drop:3.188,stops:false})
  for(const k of sides){
    for(let i=0;i<5;i++)f.box(.689*k,y+.403+i*.53,-.048,.596,.158,.146,'#574f43',0,0,.49)
    f.box(k*1.251,18.374,.106,.094,4.68,.259,grey)
  }
}

// A lucarne stands plumb out of the sloping face. The gable tucks
// back into the octagon. The long taper beyond is deliberately plain.
function lucarne(f){
  f.box(0,25.125,-.44,1.256,1.947,.961,ash)
  f.gable(0,26.092,-.44,1,.72,1.391,ash,pi/2)
  const draw=mouldings(f,960)
  for(const k of sides){
    f.beam(k*.745,26.085,.069,0,26.89,.069,.14,dress)
    f.box(k*.265,25.268,.061,.399,1.063,.089,'#3f392f')
    const head=archPath(k*.265,25.795,.199,.382,true,7)
    section(head,[[-.194,.055],[-.194,.073],[0,.074],[0,.143],[.093,.143],[.093,.067]],
      (...p)=>draw(bed,...p))
    for(let i=0;i<4;i++)f.box(k*.265,24.971+i*.233,.132,.393,.049,.109,iron)
  }
}

export function tower(p){
  // Crossing retained at EA 1 m DSM/DTM axis and spire return 45.91 m.
  // Walker POX0063351 and St John, Burford, the tower.JPG: clock above
  // the round-headed opening, one belfry arch and a lucarne above it.
  const r=range(p,'crossing',-4.08,4.08,-4.08,4.08,23.173,{stone:ash})
  const order=gothicOrder(r.south,{stone:grey,trim:dress,edge,style:'decorated'})
  for(const [i,name] of ['south','east','north','west'].entries()){
    const f=r[name]
    for(const y of [10.852,16.034,23.142])f.moulding({y,mitres:[1,1],colour:dress,
      profile:[[-.02,-.167],[.05,-.159],[.244,-.051],[.244,.041],[.141,.109],[-.027,.124]]})
    if(name==='south'||name==='north')lower(f)
    if(name==='south'||name==='west')clock(f,14.728,.046,.821,{rim:grey,face:'#233951',marks:gilt})
    belfry(order,f)
    cornice(f)
    lucarne(face(face(p,0,0,i*pi/2),0,3.657))
  }
  for(const i of sides)for(const k of sides){
    if(i<0&&k>0)continue
    order.pinnacle(p,{x:i*3.824,z:k*3.824,y:24.113,width:.409,shaft:.884,height:1.822,panel:false,crockets:2})
  }
  const stair=face(p,-3.662,3.662)
  stair.box(0,17.527,0,1.824,16.649,1.824,ash)
  for(const h of [10.861,16.064,23.156,24.261,25.719])stair.box(0,h,0,2.013,.124,2.013,grey)
  for(const i of sides)for(const k of sides)stair.box(i*.667,26.098,k*.667,.495,.693,.495,ash)
  for(const h of [13.12,18.86,22.172])stair.box(0,h,.911,.136,.632,.048,'#443e34')
  p.cyl(0,34.694,0,.102,4.166,22.432,'#928976',8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    p.beam(4.176*Math.sin(a),23.483,4.176*Math.cos(a),
      .102*Math.sin(a),45.912,.102*Math.cos(a),.073,grey)
  }
  p.ball(0,45.892,0,.184,.225,.184,edge)
  vane(p,{y:45.93,size:1.161,colour:new Color('#554738')})
  order.finish()
}
