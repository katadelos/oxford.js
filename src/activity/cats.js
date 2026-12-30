import {bearing,distance,excursion,homeWalk,quietSpot,random} from './catTrips.js'
import {roadMargin} from '../landscape/carriageway.js'
import {motorApproach} from './rightOfWay.js'
import * as T from 'three'

const {sin,cos,atan2,hypot}=Math
const {damp,smoothstep,clamp}=T.MathUtils
const cream=0xffebce,ink=0x1f1b1b
// Coat, bib, markings and tabby pattern. Street populations and litters are illustrative.
export const coats=[
  [0xda965d,cream,0x7c3a19,true],[0x29272c,cream,ink],[0x9f856c,0xdcc7a5,0x483930,true],
  [0x777984,0xa2a1a7,0x464954,true],[cream,cream,0xbd7441,true],[0x262429,0x262429,ink],
  [0xebe2d3,cream,0x38343c],[0xa25832,0xe3b886,0x63331f,true]
]

const angle=a=>atan2(sin(a),cos(a))
export function cats(model,elevation,free,walks){
  const families=new Map(),active=[]
  function pet({x,z},seed,adult,time){
    const kitten=!!adult,phase=seed+(kitten?4:0)
    return {x,z,y:elevation(x,z),home:{x,z},yaw:phase,
      coat:adult?.coat??coats[Math.floor(Math.abs(seed*13))%coats.length],
      iris:adult?.iris??(sin(phase*7)>0?0xa0b86b:0xd8a347),size:(kitten?.59:1)+sin(phase*5)*.09,
      seed:phase,rng:Math.floor(phase*1e6),adult,kitten,speed:0,step:0,stride:.38,
      sleep:0,nap:time+9+12*(1+sin(phase*4)),stalk:0,sit:0,sniff:0,groom:0,friendly:0,alarm:0,look:0,nod:0,
      mode:'watch',until:time+1+sin(phase),hunt:time+4+2*sin(seed),
      elapsed:0,seek:time+2,social:time+2,alert:time,stops:[],range:kitten?6:95+125*cos(seed)**2}
  }

  // A clear destination on the far pavement can still lead straight
  // through traffic. Check the intervening ground as well.
  function clear(cat,p){
    const n=Math.ceil(distance(cat,p)/.24)
    let y=cat.y
    for(let i=1;i<=n;i++){
      const x=cat.x+(p.x-cat.x)*i/n,z=cat.z+(p.z-cat.z)*i/n
      if(!free(x,z)||(i%4===0||i===n)&&roadMargin(x,z)<.15)return false
      const h=elevation(x,z)
      if(Math.abs(h-y)>.18)return false
      y=h
    }
    return true
  }
  function hunt(cat,groups,states,time){
    let nearest=11,choice
    for(const pair of groups){
      const bird=states.get(pair.seed)
      if(!bird||bird.depart<time+2)continue
      const point=bird.back?pair.b:pair.a,d=distance(cat,point)
      if(d<2.5||d>=nearest||Math.abs(point.y-cat.y)>.55||!clear(cat,point))continue
      nearest=d
      choice={point,bird,launch:time+1.4}
    }
    cat.hunt=time+(choice?22+random(cat)*24:3)
    if(choice){
      cat.chase=choice
      cat.mode='hunt'
      cat.until=choice.launch+2.7
    }
  }
  function rest(cat,time){
    if(cat.mode==='shelter'&&distance(cat,cat.goal)<.14){
      cat.mode=random(cat)<.68?'sleep':'sit'
      cat.until=time+(cat.mode==='sleep'?28:7)*(1+random(cat))
      cat.social=cat.until
      cat.hunt=Math.max(cat.hunt,cat.until)
      cat.nap=cat.until+45+random(cat)*65
      return
    }
    if(cat.mode==='explore'&&random(cat)<.6&&excursion(cat,time,clear,walks))return
    const r=random(cat)
    cat.mode=r<.5?'sniff':r<.83?'watch':'groom'
    cat.until=time+(r<.83?1+random(cat)*2:4+random(cat)*6)
    cat.chase=null
  }
  // Follow the cat's bearing around walls and stop short of traffic.
  function roam(cat,time,mode='roam',heading,car){
    const home=cat.adult||cat.home,back=distance(cat,home)>cat.range
    const a=heading??(back?bearing(cat,home):cat.yaw+(random(cat)-.5)*4.8)
    const length=mode==='roam'?(cat.kitten?1+2*random(cat):3+8*random(cat)):3+3*random(cat)
    const margin=car&&roadMargin(cat.x,cat.z)
    for(const turn of car?[0,.65,-.65,1.23,-1.23]:[0,1,-1,1.8,-1.8,Math.PI]){
      const dx=sin(a+turn),dz=cos(a+turn)
      let end=0,y=cat.y
      for(let d=.25;d<=length;d+=.25){
        const x=cat.x+d*dx,z=cat.z+d*dz
        if(!free(x,z)||(car?!car.clear(x,z):roadMargin(x,z)<.3))break
        const h=elevation(x,z)
        if(Math.abs(h-y)>.18)break
        y=h;end=d
      }
      // On a broad road even a full sprint may take two bounds to
      // reach the flags. Allow the first if it gains ground towards them.
      if(end<(car?.75:1))continue
      if(car&&roadMargin(cat.x+dx*(end-.22),cat.z+dz*(end-.22))<Math.min(.15,margin+.25))continue
      cat.goal={x:cat.x+dx*(end-.22),z:cat.z+dz*(end-.22)}
      cat.mode=mode
      cat.pace=car?4.6:mode==='roam'?.52+.54*random(cat):mode==='flee'?3.7:2.1
      cat.until=time+end/cat.pace+1.2
      return
    }
    rest(cat,time)
  }

  function separate(pair,time){
    for(const cat of [pair.a,pair.b]){
      cat.pair=null
      cat.social=time+8+14*random(cat)
      rest(cat,time)
    }
  }
  function invite(cat,time){
    cat.seek=time+1.4+random(cat)
    let other,nearest=cat.kitten?4:10
    for(const p of active){
      if(p===cat||p.pair||p.chase||p.mode==='flee'||p.mode==='shelter'||p.social>time)continue
      const d=distance(cat,p)
      if(d<nearest&&clear(cat,p)){other=p;nearest=d}
    }
    if(!other)return
    cat.pair=other.pair={a:cat,b:other,until:time+nearest/.75+3}
    cat.mode=other.mode='meet'
  }
  // One clock owns both participants. Meet nose to nose, pause, then
  // either part or take turns leading a short game of chase.
  function encounter(pair,time){
    const {a,b}=pair
    if(!a.active||!b.active||time>pair.until)return separate(pair,time)
    if(a.mode==='meet'&&distance(a,b)<.245*(a.size+b.size)){
      a.mode=b.mode='greet'
      pair.turn=time+1.6
    }
    if(time<pair.turn||a.mode==='meet')return
    if(!pair.leader){
      if(!a.kitten&&!b.kitten&&random(a)<.57)return separate(pair,time)
      pair.leader=a.kitten?b:a
      pair.until=time+4.6
    }else pair.leader=pair.leader===a?b:a
    const lead=pair.leader,follow=lead===a?b:a
    follow.mode='pursue'
    roam(lead,time,'play',bearing(follow,lead))
    if(lead.mode!=='play')return separate(pair,time)
    pair.turn=time+2.3
  }

  function move(cat,p,pace,stop,dt,car){
    const d=distance(cat,p),turn=angle(bearing(cat,p)-cat.yaw)
    const limit=(cat.mode==='flee'?10:6)*dt
    if(d>.01)cat.yaw+=clamp(turn,-limit,limit)
    const speed=Math.min(pace,Math.max(0,d-stop)*5)*Math.max(0,cos(turn))*(1-cat.sit)*(1-cat.sleep)
    const travel=Math.min(Math.max(0,d-stop),dt*damp(cat.speed,speed,10,dt))
    if(travel<.00001)return 0
    const x=cat.x+sin(cat.yaw)*travel,z=cat.z+cos(cat.yaw)*travel
    if(!free(x,z)||car&&!car.clear(x,z))return -1
    const y=elevation(x,z)
    if(Math.abs(y-cat.y)>.18)return -1
    for(const other of active){
      if(other===cat)continue
      const gap=(x-other.x)**2+(z-other.z)**2
      if(gap<(.19*(cat.size+other.size))**2&&gap<(cat.x-other.x)**2+(cat.z-other.z)**2)return -1
    }
    if(cat.child&&(!cat.trail.length||distance(cat,cat.trail.at(-1))>.55)){
      cat.trail.push({x:cat.x,z:cat.z})
      if(cat.trail.length>32)cat.trail.shift()
    }
    cat.x=x;cat.z=z;cat.y=y
    return travel
  }
  function act(cat,time,dt,car){
    const {pair,adult,chase}=cat
    const friend=pair&&(pair.a===cat?pair.b:pair.a)
    let p,pace=0,stop=0
    const crouch=chase&&time<chase.launch
    switch(cat.mode){
      case 'hunt':
        p=chase.point;pace=crouch?.27:4.2;stop=.1
        break
      case 'meet':
      case 'greet':
      case 'pursue':
        p=friend
        pace=cat.mode==='meet'?.92:cat.mode==='pursue'?2.8:0
        stop=(cat.mode==='pursue'?.34:.222)*(cat.size+friend.size)
        break
      case 'follow':
        p=cat.goal;pace=2.45;stop=p===adult?.7:.12
        break
      case 'play':
      case 'flee':
      case 'shelter':
      case 'explore':
      case 'roam':
        p=cat.goal;pace=cat.pace
        break
    }
    const travel=p?move(cat,p,pace,stop,dt,car):0
    if(travel<0){
      if(pair)separate(pair,time)
      else rest(cat,time)
    }else if(p&&!pair&&distance(cat,p)<stop+.06)rest(cat,time)
    cat.speed=travel>0?travel/dt:damp(cat.speed,0,18,dt)
    cat.stride=.38+.48*smoothstep(cat.speed,1,3)
    cat.step+=Math.max(0,travel)/(cat.stride*cat.size)
    const focus=p||friend||(adult&&distance(cat,adult)<4?adult:null)
    const look=focus?clamp(angle(bearing(cat,focus)-cat.yaw),-.94,.94):.65*sin(time*1.1+cat.seed)
    const nod=friend?atan2(cat.y-friend.y+.33*(cat.size-friend.size),distance(cat,friend)):0
    cat.nod=damp(cat.nod,clamp(nod,-.48,.48),6,dt)
    cat.look=damp(cat.look,look,8,dt)
    cat.stalk=damp(cat.stalk,crouch?1:0,6,dt)
    cat.sleep=damp(cat.sleep,cat.mode==='sleep'?1:0,cat.mode==='flee'?12:3,dt)
    cat.sit=damp(cat.sit,cat.mode==='sit'||cat.mode==='groom'?1:0,cat.mode==='flee'?12:5,dt)
    cat.groom=damp(cat.groom,cat.mode==='groom'?1:0,4,dt)
    cat.sniff=damp(cat.sniff,cat.mode==='sniff'?1:0,6,dt)
    cat.friendly=damp(cat.friendly,pair?1:0,5,dt)
    cat.alarm=damp(cat.alarm,cat.mode==='flee'?1:0,7,dt)
  }

  // Look just beyond drawing distance. A family keeps its home and
  // trail when the camera passes into the next street.
  let lastX=Infinity,lastZ=Infinity
  function settle(eye,time,disturbance){
    if(hypot(eye.x-lastX,eye.z-lastZ)<9)return
    lastX=eye.x;lastZ=eye.z
    const reach=65
    walks.visit(eye.x,eye.z,reach,(nodes,key)=>{
      if(families.has(key))return
      const site=homeWalk(nodes)
      if(!site||distance(eye,site)>reach||!free(site.x,site.z))return
      site.y=elevation(site.x,site.z)
      site.rng=key
      const home=quietSpot(site,clear,free,elevation,disturbance,eye,active)
      if(!home)return
      const {seed}=site,cat=pet(home,seed,null,time)
      if(sin(seed*7)>.5){
        const child={x:home.x-.62*sin(seed),z:home.z-.62*cos(seed)}
        if(clear(cat,child)){
          cat.child=pet(child,seed,cat,time)
          cat.trail=[]
        }
      }
      families.set(key,cat)
    })
  }
  function update(dt,time,eye,view,groups,states,disturbance,car){
    model.reset()
    if(groups)settle(eye,time,disturbance)
    for(const cat of active)cat.active=false
    active.length=0
    for(const [key,cat] of families){
      if(distance(eye,cat.home)>320&&distance(eye,cat)>110&&
        (!cat.child||distance(eye,cat.child)>47)){
        families.delete(key)
        continue
      }
      if(!groups)continue
      active.push(cat)
      if(cat.child)active.push(cat.child)
    }
    for(const cat of active)cat.active=true
    for(const cat of active){
      if(cat.pair&&(cat.pair.a===cat||!cat.pair.a.active))encounter(cat.pair,time)
      const risk=motorApproach(car,cat.x,cat.z,0,0,1.45)
      if(risk&&Math.abs(cat.y-elevation(car.x,car.z))<2){
        const sign=risk.side<0?-1:1
        if(cat.mode==='flee'&&time<cat.until&&
          sign*((cat.goal.x-cat.x)*car.c+(cat.goal.z-cat.z)*car.s)>.2)continue
        if(cat.pair)separate(cat.pair,time)
        cat.chase=null
        roam(cat,time,'flee',atan2(sign*car.c,sign*car.s),car)
        continue
      }
      if(time<cat.alert||distance(cat,eye)>45)continue
      cat.alert=time+.32
      const near=distance(cat,eye)<1.25&&Math.abs(eye.y-cat.y)<2.4
      if(cat.mode!=='flee'&&(near||disturbance(cat.x,cat.y,cat.z))){
        if(cat.pair)separate(cat.pair,time)
        cat.chase=null
        roam(cat,time,'flee',near?bearing(eye,cat):bearing(cat,cat.home))
        cat.alert=time+3
      }
    }
    for(const cat of active){
      if(cat.pair||cat.mode==='flee'&&time<cat.until)continue
      if(cat.chase&&(!states||time<cat.chase.launch&&time>=cat.chase.bird.depart))rest(cat,time)
      // Rejoin around corners via the adult's recent footfalls.
      if(cat.adult&&distance(cat,cat.adult)>cat.range&&time>=(cat.rejoin??0)){
        cat.rejoin=time+.65
        const adult=cat.adult
        cat.goal=clear(cat,adult)?adult:adult.trail.findLast(p=>distance(cat,p)>.35&&clear(cat,p))
        if(cat.goal){
          cat.mode='follow'
          cat.until=time+4
        }else roam(cat,time)
        continue
      }
      if(cat.mode==='shelter'&&time<cat.until)continue
      if(!cat.chase&&time>=cat.nap&&(!cat.adult||cat.adult.mode==='sleep'||cat.adult.mode==='sit')){
        cat.nap=time+9+random(cat)*10
        const goal=quietSpot(cat,clear,free,elevation,disturbance,eye,active)
        if(goal){
          cat.mode='shelter'
          cat.pace=.83
          cat.goal=goal
          cat.until=time+12
          continue
        }
      }
      if(!cat.chase&&time>=cat.social&&time>=cat.seek)invite(cat,time)
      if(cat.pair)continue
      if(states&&distance(cat,eye)<45&&!cat.kitten&&time>=cat.hunt&&!cat.chase){
        hunt(cat,groups,states,time)
      }
      if(time>=cat.until){
        if(cat.chase||cat.mode==='explore'||cat.mode==='roam'||cat.mode==='flee')rest(cat,time)
        else if(cat.kitten||random(cat)<.22||!excursion(cat,time,clear,walks))roam(cat,time)
      }
    }
    // Distant trips keep their clocks, without posing every frame.
    // Subdivide travel so a sprint cannot skip a wall after a slow frame.
    for(const cat of active){
      const close=distance(cat,eye)<48
      cat.elapsed+=dt
      if(!close&&cat.elapsed<.18)continue
      for(let left=Math.min(cat.elapsed,.25);left>0;left-=.04)act(cat,time,Math.min(left,.04),car)
      cat.elapsed=0
    }
    for(const cat of active)if(distance(cat,eye)<48)model.draw(cat,time,view,eye)
    model.finish?.()
  }
  function startles(point){
    for(const cat of active){
      const radius=cat.speed>1?2.25:1.1
      if(Math.abs(cat.y-point.y)<.55&&(cat.x-point.x)**2+(cat.z-point.z)**2<radius**2)return true
    }
    return false
  }
  return {update,startles}
}
