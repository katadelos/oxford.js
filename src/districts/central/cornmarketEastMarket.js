import {Color} from 'three'
import {layFlag} from '../../survey/streetProfile.js'
import {world,angle} from '../../survey/southRoads.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facade} from '../../core/facade.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {groundLevel,face,pitch,stack,cream,oak,gilt,trim,slate,iron,brick,pi,sides} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {bracket,collar} from '../../architecture/craft/wrought.js'
import {placed,retain} from '../../core/placement.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {block,elevation,opening,sash,door} from './cornmarket.js'
import {band,archivolt,ledge,crown,gallery,flowerBox} from './cornmarketEastJoinery.js'

export const chambers={id:'cornmarket/13-14',period:1911,depth:11.97,eaves:12.36,wall:material('render','#dac9ab'),
  source:'Oxford History, Clarendon Chambers 13–15. Postcard 7799 S and Market Street entrance, JOJ 7 Sep 1867.',
  inferred:'Radius of the bend, glazing, depth and pitch of roof.'}
export const margetts={id:'cornmarket/12',period:1908,depth:12,eaves:12.387,wall:material('render','#c7bba5'),
  source:'Oxford History, 11–12, Taunt POX0103780 and advert of 3 Apr 1880. Private Market Street door.',
  inferred:'Corner radius, return fenestration, window stock, lamp fittings and blind colour. Before the 1912 move to No. 2.'}

// Taunt POX0103780. A single globe casts its shadow down the close-
// striped canvas. Suspend the crown clear of the roller. At the wall
// the foot bears on the solid masonry just outside the narrow light.
function margettsLamp(f){
  const x=f.w/2-.387,z=1.634
  f.part('lamp',{kind:'bracket',x,y:3.46,width:.413,height:1.488,projection:z+.21})
  const arm=placed(f,x,.016,-pi/2,3.762)
  bracket(arm,{width:z+.012,height:.429,colour:iron})
  const light=retain(face(f,x,z),'hatter-lamp')
  const black=material('iron',iron),brass=material('brass','#b69056')
  light.cyl(0,3.915,0,.018,.018,.572,black,12)
  light.ball(0,2.967,0,.164,.209,.164,{gas:'#f4e7c8'})
  revolve(light,black,[[3.074,.097],[3.102,.137],[3.144,.174],[3.16,.204],[3.186,.204],
    [3.193,.147],[3.217,.116],[3.259,.093],[3.451,.088],[3.462,.108],[3.485,.108],
    [3.498,.091],[3.554,.076],[3.588,.041],[3.707,.026]],{steps:28,range:185,caps:true})
  for(const y of [3.212,3.463])
    revolve(light,brass,[[y,.117],[y+.009,.117],[y+.015,.109]],{steps:24,range:185})
  for(const y of [3.628,4.135])collar(light,{y,r:.037})
  revolve(light,brass,[[2.715,.009],[2.733,.022],[2.754,.022],[2.766,.058],[2.784,.068]],
    {steps:18,range:185,caps:true})
}

// Twin blind arches over straight timber transoms. POX0103780 and the
// 13_15_old crop both show stucco beneath the two concentric mouldings.
function archedGroup(f,x){
  f.opening({id:'venetian',kind:'sash',x,y:4.907,width:1.508,height:1.984,lights:3,rows:4})
  for(const k of sides){
    sash(f,x+k*1.171,4.907,.563,1.984,1)
    f.box(x+k*.833,4.916,.047,.148,2.041,.168,trim)
  }
  for(const w of [.837,1.711])archivolt(f,x,6.014,w,w/2)
}

// A wide glazed chord is flanked by two narrow plaster cheeks. Project
// each string round the same five edges as the curved walls. Both faces
// end on the tangent, including the return of the shop display.
export function corner(s,spec,k,merchant,trade,tint){
  const {depth:d,eaves:h,wall}=spec,w=s.w,r=1.676,base=-1.1
  const x=-k*r/2,u=k*(w/2-r),turn=.361
  const angles=[0,turn,pi/2-turn,pi/2]
  const joints=angles.map(a=>[u+k*r*Math.sin(a),-r+r*Math.cos(a)])
  const curves=joints.slice(1).map(([x,z],i)=>{
    const [a,b]=joints[i],yaw=k*(angles[i]+angles[i+1])/2
    const p=face(s,(a+x)/2,(b+z)/2,yaw)
    return {p,width:Math.hypot(a-x,b-z)}
  })
  const line=[[-k*w/2,0],...joints,[k*w/2,-d]]
  if(k<0)line.reverse()
  const outline=[...line,[-k*w/2,-d]]
  const route=joints.map(t=>s.survey(...t))
  const model=building(s,{...spec,width:w,base,outline:outline.map(p=>s.survey(...p))})
  s.footprintPolygon(outline)
  const seat=.819
  s.box(x,(h+base)/2,-(d+seat)/2,w-r,h-base,d-seat,wall)
  s.box(k*(w-r-.16)/2,(h+base)/2,-(d+r)/2,r-.16,h-base,d-r,wall)
  s.obstacle(x,-d/2,w-r,d)
  s.obstacle(k*(w-r)/2,-(d+r)/2,r,d-r)
  const front=elevation(model,'front',face(s,x,0),{width:w-r})
  front.cut=facade(front,front.w,h,base,wall,seat)
  front.facing={left:0,right:0,depth:seat}
  const side=elevation(model,'market',face(s,k*w/2,-(d+r)/2,k*pi/2),{width:d-r,skin:true})
  for(const [j,{width,p}] of curves.entries()){
    // Clarendon Chambers has its own closing flags. At Margetts the
    // two surveyed walks meet on the splay itself (marketSurvey).
    if(k>0){
      const reach=j===1?1.426:1.102
      const top=groundLevel(p,0,.496)+.086
      const n=j===1?2:1,span=(width+.379)/n
      for(let i=0;i<n;i++)p.box((i+.5-n/2)*span,top-.147,reach/2-.028,span-.009,.294,reach,'#bbae97')
      layFlag(...world(...p.survey(0,reach/2-.028)),p.yaw-angle,width+.379,reach,0,route)
    }
    const showcase=k<0&&j===1
    const depth=showcase?seat:.16
    p.box(0,(h+base)/2,-(1.437+depth)/2,width,h-base,1.437-depth,wall)
    p.obstacle(0,-.482,width,.964)
    const f=elevation(model,'bend-'+j,p,{width,skin:!showcase})
    if(j!==1)continue
    for(const y of [4.896,8.341,11.097])sash(f,0,y,1.134,y<9?1.938:1.311,2)
    if(k>0)door(f,0,1.053,2.903,tint)
    else{
      // A narrow second case turns the window onto Market Street.
      // Leave the stone cheeks where the deep backs meet at a skew.
      f.cut=facade(f,width,h,base,wall,seat)
      f.facing={left:0,right:0,depth:seat}
      recessedShop(f,{id:'turn',width:1.135,setback:.643,base,shop:{trade,tint,style:'oak',
        displayOnly:true,lights:1,shelves:3}})
    }
  }
  for(const [y,colour,section] of [
    [2.939,tint,[[-.021,0],[.128,0],[.128,.067],[.093,.106],[.093,.563],[.142,.609],[.142,.672],[-.021,.719]]],
    [3.6,tint,ledge],[5.915,trim,ledge],[6.981,trim,ledge],[9.804,trim,ledge],[h-.302,trim,crown]
  ])runMoulding(s,{path:line.map(([x,z])=>[x,y,z]),section,colour})

  // A flat apron inside the curved cornice meets the straight slate
  // slope behind it. Keep the flat clipped to the same outline.
  const apron=mouldings(s,1600),roof=new Color(slate)
  for(let i=1;i<=outline.length;i++)
    apron(roof,[0,h,-d/2],...[outline[i-1],outline[i%outline.length]].map(([x,z])=>[x,h,z]))
  pitch(s,0,h,-(d+r)/2,w,d-r,2.23,slate,wall)
  sash(front,0,11.139,1.316,1.312,2)
  sash(front,0,8.329,1.437,2.021,2)
  archedGroup(front,0)
  for(let i=0;i<4;i++){
    const x=k*side.w*((i+.5)/4-.5)
    sash(side,x,11.097,1.21,1.31,2)
    sash(side,x,8.31,1.36,2.01,2)
    if(i===0){
      // The next arch on the old Market Street return is blocked.
      archivolt(side,x,5.986,1.692,.846)
      archivolt(side,x,5.986,.802,.401)
    }else sash(side,x,4.944,1.305,1.89)
    if(i===(k>0?0:2))door(side,x,1.33,2.803,tint)
    else opening(side,x,1.674,1.692,2.112,3,1,oak)
  }
  const entry=-k,striped=k<0
  recessedShop(front,{id:'case',setback:.643,base,shop:{name:merchant,trade,tint,entry,
    style:'oak',return:striped?'splay':'bow',lights:2,shelves:3}})
  // Taunt POX0103780, September 1907. The close-spaced dark bars
  // continue across the free edge. Dye and radial cutting are inferred.
  shopBlind(front,{id:'blind',width:front.w,tint,striped,stripePitch:.174,head:[2.971,.107],
    rail:[2.461,1.257],pivot:[2.061,.066],corner:{id:'corner-blind',radius:r,side:k,cheekAngle:turn}})
  if(striped)margettsLamp(front)
  side.sign(merchant,0,3.271,.111,side.w-.705,.439,tint,gilt)
  side.box(-k*(side.w/2-1.63),6.638,.021,2.593,.327,.078,iron)
  side.sign('MARKET STREET',-k*(side.w/2-1.63),6.638,.066,2.528,.296,iron,cream)
  const pipe=k*(side.w/2-.318)
  downpipe(side,{path:[[pipe,h-.478,.17],[pipe,.267,.17],[pipe,.138,.351]]})
  stack(s,-k*(w/2-.663),h+2.247,-d/2,3,brick)
}

export function agent(s){
  const f=block(s,'cornmarket/11',12.803,11.8,'#ccc6b5','11–12, Hamlet & Dulake 1903–11. POX0103780, POX0104141.',
    {role:'render',period:1908,frontDepth:.849})
  pitch(f,0,12.803,-5.9,f.w,11.8,2.26,slate,'#d9ccb0')
  recessedShop(f,{id:'case',base:-1.04,setback:.609,shop:{name:'HAMLET & DULAKE',trade:'agent',tint:'#293946',entry:1,
    arched:true,lights:2,spacing:.599}})
  // Two banks of property particulars above the low stallboard. Keep
  // the actual contents unreadable: they cannot be read on Taunt's plate.
  for(let j=0;j<4;j++){
    const x=-1.698+j*.687,y=1.678+(j%2)*.095
    f.box(x,y,-.039,.617,.754,.013,'#ded1b4')
    for(let i=-3;i<=3;i++)f.box(x,y+i*.078,-.027,i===3?.329:.495,i===3?.026:.009,.012,'#817258')
  }
  // The top two tiers share an apron, with a distinct cornice above
  // each sash. The lowest bay projects independently below the string.
  const bay={x:0,width:2.964,frontWidth:1.431,projection:.651,lights:1,columns:3,returnColumns:2,
    rows:6,surround:'#c7bdaa',trim:'#e1d6c3'}
  f.bay({...bay,id:'lower',y:5.19,height:2.374})
  f.bay({...bay,id:'upper',brackets:true,courses:[9.566],tiers:[{y:8.263,height:2.18},{y:11.148,height:2.193}]})
  band(f,6.798)
  band(f,12.479,f.w,0,trim,crown)
  f.box(0,13.083,-.084,f.w,.589,.317,'#ccc6b5')
  band(f,13.366)
  const deck=3.783,rail=1.194
  gallery(f,{y:deck,depth:rail,height:.803,lattice:true})
  for(const k of sides)flowerBox(f,k*1.469,4.12,.913,1.829,{deck,rail})
  stack(f,.126,15.294,-5.9,5,brick)
}
