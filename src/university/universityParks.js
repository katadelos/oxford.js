import {pleasureWalk,parksRoads,west,north,winter,river,elm,middle,south,edge} from '../survey/parksSurvey.js'
import {crossings,parksDecks,profile,station} from './parksLevels.js'
import {tree,standard} from '../landscape/trees.js'
import {placed} from '../core/placement.js'
import {material,masonry} from '../architecture/materials.js'
import {world} from '../survey/southRoads.js'
import {parcel} from '../landscape/cover.js'
import {cricket} from '../landscape/pitches.js'
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {bridgeSurface} from '../architecture/bridgeRoad.js'
import {stoneBridge} from '../architecture/stoneBridge.js'
import {bankHeight} from '../water/bankSurface.js'
import {heightAt,carriagewayHeight} from '../landscape/terrain.js'

const D=[-1,1],pi=Math.PI,cream='#e5dcc2',stone='#bdad8b',tile='#92452f',brick='#a6573f',
  dark='#403731',glass='#37494b',iron='#353a37',green='#385347',gold='#c79f58',slate='#555659'

function parkRandom(){
  let seed=239189157 // Tree placement, independent of the turf texture.
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function playingFields(s){
  parcel([[181,-787],[183,-798],[270,-841],[382,-898],[462,-943],[566,-1026],
    [657,-1092],[734,-1141],[778,-1150],[788,-1098],[782,-1030],[783,-976],
    [798,-922],[821,-880],[857,-844],[891,-792],[928,-738],[956,-697],
    [981,-643],[993,-589],[946,-570],[809,-516],[745,-478],[663,-444],
    [564,-511],[558,-639],[282,-639],[254,-673],[212,-721]],{colour:'#819255',height:.13})
  cricket(542,-815,-.542,76,78,6,false)
  const wicket=placed(s,542,-815,.542,0)
  for(const k of D){
    for(const i of [-1,0,1])wicket.cyl(i*.096,.367,k*10.058,.017,.02,.729,cream,7)
    for(const i of D)wicket.box(i*.048,.741,k*10.058,.094,.019,.022,cream)
    for(const [z,w] of [[10.058,2.64],[8.84,3.77]])wicket.box(0,.045,k*z,w,.021,.061,cream)
    for(const i of D)wicket.box(i*1.32,.045,k*10.32,.058,.021,2.95,cream)
  }
}

function pitched(f,w,d,h,r,col,cap=tile){
  for(const k of D){
    f.gable(k*(w/2-.087),h,0,.176,r,d,col)
    f.box(0,h+r/2,k*d/4,w+.35,.162,Math.hypot(d/2,r)+.36,cap,0,0,k*Math.atan2(r,d/2))
  }
  f.box(0,h+r,0,w+.44,.188,.216,cap)
}
function opening(f,u,y,z,w,h,n,trim=cream){
  f.box(u,y,z,w+.21,h+.17,.171,trim)
  f.box(u,y,z+.106,w,h,.083,glass)
  for(let j=1;j<n;j++)f.box(u+w*(j/n-.5),y,z+.169,.056,h,.06,trim)
  for(const j of D)f.box(u,y+j*h*.182,z+.181,w,.047,.067,trim)
  f.box(u,y-h*.5-.116,z+.065,w+.39,.139,.41,trim)
}
function stack(f,x,z,y,col){
  f.box(x,y,z,1.22,4.91,.86,col)
  for(const dy of [1.81,2.27,2.51])f.box(x,y+dy,z,1.49,.19,1.13,col)
  for(const i of [-1,0,1])f.cyl(x+i*.373,y+2.97,z,.145,.177,.83,'#9d5133',9)
}

// Jackson's 1881 pavilion. Historic England 1047099 records the original
// five bays, white timber gables, tile hanging and balustraded lantern.
function pavilion(s){
  const p=placed(s.level(587.8,-739.7),587.8,-739.7,pi+.561,0)
  const {box:B,beam,cyl}=p
  masonry(p,0,1.58,0,19.27,4.92,8.53,brick,0,'brick')
  p.block(0,0,19.27,8.53)
  pitched(p,19.27,8.53,4.03,3.77,tile)
  for(const k of D){
    const end=placed(p,k*9.635,0,k*pi/2,0)
    for(let j=0;j<13;j++)end.box(0,4.21+j*.257,.117,7.97-j*.536,.279,.174,j%2?tile:'#9b533b')
    for(const i of D){
      end.beam(i*4.49,3.95,.26,0,7.97,.26,.204,cream)
      opening(end,i*2.09,2.14,.068,1.52,2.16,3)
    }
    opening(end,0,5.63,.249,1.49,1.44,2)
    stack(p,k*8.14,-1.56,6.92,brick)
  }
  B(0,.21,5.77,19.8,.64,3.34,stone)
  B(0,.56,5.77,19.9,.11,3.42,'#a88765')
  B(0,3.79,5.94,20.12,.16,3.97,tile,0,0,.295)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*3.77
    B(x,1.97,7.18,.183,2.92,.183,cream)
    B(x,.94,7.18,.276,1.06,.276,green)
    B(x,3.15,7.18,.382,.23,.36,cream)
    for(const k of D){
      if((j===0&&k===-1)||(j===5&&k===1))continue
      beam(x,2.47,7.18,x+k*.85,3.10,7.18,.123,cream)
      beam(x,2.79,7.18,x+k*.57,3.11,7.18,.093,cream)
    }
    if(j<5){
      const u=x+1.885
      opening(p,u,2.02,4.329,2.31,2.58,4)
      B(u,2.04,4.546,.116,2.54,.09,cream)
      for(const k of D)B(u+k*.581,.98,4.541,1.09,.491,.095,green)
      if(j!==2){
        for(const y of [.76,1.49])B(u,y,7.18,3.78,.093,.109,cream)
        for(let i=-6;i<=6;i++)B(u+i*.264,1.11,7.18,.067,.66,.067,cream)
      }
    }
  }
  B(0,3.23,7.59,20.11,.237,.19,cream)
  for(let i=0;i<4;i++)B(0,.074+i*.131,8.57-.32*i,3.44,.16,.45,stone)
  for(const u of [-6.79,0,6.79]){
    B(u,5.05,1.91,3.55,2.41,4.67,cream)
    p.gable(u,6.18,1.91,4.68,1.88,3.58,cream,pi/2)
    opening(p,u,5.29,4.31,2.32,1.64,2)
    B(u,6.25,4.42,3.78,.159,.155,dark)
    for(const k of D){
      B(u+k*.94,7.15,1.99,5.33,.173,2.95,tile,pi/2,0,k*pi/4)
      B(u+k*1.71,5.15,4.36,.147,2.29,.143,dark)
      beam(u+k*1.97,6.11,4.61,u,8.16,4.61,.164,cream)
      beam(u+k*1.46,6.27,4.33,u,7.92,4.33,.11,dark)
    }
    B(u,7.11,4.31,.122,1.85,.189,dark)
    cyl(u,8.44,4.51,.032,.102,.83,cream,8)
  }
  const back=placed(p,0,-4.273,pi,0)
  for(let j=-3;j<=3;j++)opening(back,j*2.61,2.05,.01,1.51,1.93,3)
  B(0,7.89,0,2.91,.35,2.91,cream)
  for(let j=0;j<4;j++){
    const side=placed(p,0,0,j*pi/2,0)
    for(const y of [8.16,8.88])side.box(0,y,1.28,2.74,.11,.11,cream)
    for(let i=-4;i<=4;i++)side.box(.298*i,8.5,1.28,.068,.71,.073,cream)
    side.box(1.27,8.59,1.27,.156,1.22,.156,cream)
  }
  cyl(0,8.36,0,.82,.86,.93,green,8)
  for(let i=0;i<8;i++)cyl(.74*Math.cos(i*pi/4),9.53,.74*Math.sin(i*pi/4),.064,.091,1.63,cream,8)
  cyl(0,10.41,0,1.01,1.01,.187,cream,8)
  for(const [y,r,R,h] of [[10.62,.67,1.11,.32],[10.98,.56,.67,.4],[11.37,.29,.56,.38],[11.68,.071,.29,.25]])cyl(0,y,0,r,R,h,'#637871',8)
  cyl(0,12.28,0,.023,.037,1.27,iron,8)
  B(0,12.59,0,1.32,.065,.066,gold)
  B(-.46,12.61,0,.32,.29,.063,gold)
}

function lodge(s,x,z,bearing,north){
  const f=placed(s.level(x,z),x,z,bearing,0)
  const w=north?8.92:10.83,d=north?9.33:5.62,h=north?5.63:5.88
  const col=north?stone:brick
  function shell(g,W,D,H){
    masonry(g,0,H/2-.46,0,W,H+.92,D,col,0,north?'ashlar':'brick')
    g.block(0,0,W,D)
    pitched(g,W,D,H,north?3.27:2.6,col,north?slate:tile)
  }
  shell(f,w,d,h)
  const wing=placed(f,-w*.255,d/2-.9,-pi/2,0)
  shell(wing,5.11,4.69,h+.24)
  stack(f,north?.58:3.18,0,h+2.52,col)
  for(const k of D){
    const end=placed(f,k*w/2,0,k*pi/2,0)
    for(const y of [1.61,4.31])opening(end,.37,y,.081,1.71,1.61,3,north?stone:cream)
    end.box(0,h-.19,.03,d+.25,.19,.33,stone)
    if(north)for(const t of D)end.beam(t*d/2,h,.08,0,h+3.39,.08,.23,cream)
    else for(let j=0;j<12;j++)end.box(0,h+.1+j*.2,.098,d*(1-j/12),.224,.173,j%2?tile:brick)
    const outer=placed(f,0,k*d/2,k<0?pi:0,0)
    outer.box(0,.28,0,w,.6,.22,stone)
    for(const y of [1.73,4.34])opening(outer,w*.305,y,.056,1.32,1.54,2)
    outer.box(.16,1.31,.19,1.31,2.69,.2,green)
    outer.box(.16,2.11,.33,1.11,.58,.09,glass)
    outer.box(.16,2.81,.46,2.19,.17,1.23,north?slate:tile,0,0,.26)
    outer.box(.16,.06,.38,1.71,.22,1.13,stone)
  }
  const g=placed(wing,2.55,0,pi/2,0)
  for(const y of [1.79,4.32])opening(g,0,y,.081,2.03,1.54,3)
  for(const k of D)g.beam(k*2.51,h+.22,.14,0,h+(north?3.62:2.95),.14,.21,cream)
}

// The University Observatory was distinct from the Radcliffe Observatory.
// The small domes and shutter details are interpreted from the plan and
// the description of Pritchard's instruments in his memoirs.
function observatory(s){
  function house(x,z,w,d,h,n){
    const f=placed(s.level(x,z),x,z,.009,0)
    masonry(f,0,h/2-.42,0,w,h+.84,d,'#a4684f',0,'brick')
    f.block(0,0,w,d)
    f.box(0,h+.11,0,w+.41,.22,d+.44,slate)
    for(const k of D){
      const g=placed(f,0,k*d/2,k<0?pi:0,0)
      g.box(0,h-.12,.071,w+.4,.153,.341,stone)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(j===0)g.box(u,1.26,.075,1.34,2.61,.181,green)
        else opening(g,u,1.85,.09,1.45,1.83,3)
      }
    }
    return f
  }
  function dome(f,x,z,h,r){
    f.cyl(x,h+.62,z,r,r,1.34,'#7e7165',28)
    f.cyl(x,h+1.32,z,r+.13,r+.13,.19,dark,32)
    for(let i=0;i<12;i++){
      const t=i*pi/24,T=t+pi/24
      const y=h+1.41+r*Math.sin(t),Y=h+1.41+r*Math.sin(T)
      f.cyl(x,(y+Y)/2,z,r*Math.cos(T),r*Math.cos(t),Y-y+.012,'#75827e',32)
      for(const k of D)f.beam(x+k*.28,y,z+r*Math.cos(t),x+k*.28,Y,z+r*Math.cos(T),.096,dark)
    }
  }
  const principal=house(611.95,-565.62,14.64,12.08,5.56,4)
  dome(principal,-1.04,0,5.64,4.21)
  const northRoom=house(615.61,-572.44,12.67,5.98,4.91,3)
  pitched(northRoom,12.67,5.98,5.11,1.31,brick,slate)
  const long=house(623.34,-554.63,22.97,6.87,3.91,7)
  pitched(long,22.97,6.87,4.12,1.22,brick,slate)
  dome(house(630.85,-565.91,5.83,5.69,3.78,1),0,0,3.91,2.63)
}

export function universityParks(s){
  const random=parkRandom()
  playingFields(s)
  pavilion(s)
  lodge(s,184.41,-790.08,0,true)
  lodge(s,822.55,-515.89,-1.112,false)
  observatory(s)
  parsonsPleasure(s)

  function lines(points,fn){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z)
      fn(x,z,(X-x)/d,(Z-z)/d,d)
    }
  }
  function fence(points){
    lines(points,(x,z,c,t,d)=>{
      const n=Math.ceil(d/2.78),yaw=Math.atan2(-t,c)
      for(let j=0;j<n;j++){
        const u=d*j/n
        s.box(x+c*u,.52,z+t*u,.087,1.68,.087,iron,yaw)
      }
      for(const y of [.31,.75,1.19])s.box(x+c*d/2,y,z+t*d/2,d,.049,.053,iron,yaw)
      s.obstacle(x+c*d/2,z+t*d/2,d,.072,yaw)
    })
  }
  fence([[323,-568],[297,-591],[271,-616],[249,-643],[221,-679],[198,-719],[185,-752],[181,-779]])
  fence([[180,-800],[208,-818],[252,-841],[312,-860],[375,-893],[420,-919],[467,-945],[504,-972],[563,-1023.7]])
  fence([[569,-1028.3],[584,-1037],[632,-1074],[689,-1111],[731,-1138],[772,-1155]])
  fence([[679,-440],[716,-458],[760,-481],[799,-501],[808,-506]])
  fence([[827,-511],[850,-521],[877,-531],[905,-540],[938,-554]])
  for(const [x,z,a] of [[181,-783.91,.025],[812.34,-510.69,-1.98],[566,-1026,-.925]]){
    for(const k of D){
      const p=placed(s.level(x,z),x,z,a,0)
      p.box(0,1.13,k*3.57,.67,3.18,.67,stone)
      p.box(0,2.71,k*3.57,.82,.214,.82,cream)
      p.ball(0,3.01,k*3.57,.34,.36,.34,stone)
      p.block(0,k*3.57,.65,.65)
    }
  }
  // The station spacing follows the 25-inch symbols. Planting density
  // varies between the double avenue, winter garden and open river edge.
  const occupied=[]
  function specimen(x,z,h,species){
    if(occupied.some(([u,v])=>(x-u)**2+(z-v)**2<24))return
    for(const [line,width] of parksRoads){
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        if((x-a-dx*t)**2+(z-b-dz*t)**2<(width/2+1.28)**2)return
      }
    }
    if(!s.free(x,z))return
    occupied.push([x,z])
    if(species)standard(s,x,z,h,species)
    else tree(s,x,z,h)
  }
  for(const [x,z] of [[931,-739],[948,-718],[959,-705],[971,-689],[976,-671],[981,-663],
    [968,-646],[977,-626],[965,-607],[963,-589],[994,-606],[1017,-660],[1040,-617],[1045,-607],
    [1061,-589],[1075,-588],[1083,-587],[1094,-586],[1110,-585],[1118,-586]])
    specimen(x,z,9+3*Math.sin(x))
  function belt(points,spacing,offset,base,spread,species){
    let next=spacing*.46
    lines(points,(x,z,c,t,d)=>{
      for(;next<d;next+=spacing*(.81+.36*random())){
        const v=offset+(random()-.5)*spread
        specimen(x+c*next-t*v,z+t*next+c*v,base+random()*5,species)
      }
      next-=d
    })
  }
  // University Parks, Oak Walk. Elms stood on both sides until the 1970s.
  for(const k of D){
    belt(elm,12,k*5.4,10.3,1.65,'elm')
    belt(west,14.6,k*5.9,9.4,4.16)
  }
  belt(north,15,-7,9.1,6.5)
  belt(north,17.1,-17,10.2,6.93)
  belt(winter,11.6,-7.7,9.4,7.9)
  belt(winter,14.3,8.4,8.8,8.1)
  belt(middle.slice(0,8),13.4,-5,8.5,5.61)
  belt(middle.slice(7),23.4,8.41,9.4,10.7)
  belt(river.slice(2),17,7.78,8.34,7.42)
  // The Parks conservation plan, p.10, records thinning the willows
  // in 1873 for river views. Infer survivors on the short bank-side row.
  belt(river.slice(7,14),17.8,-5.1,7.95,3.65,'willow')
  belt(south.slice(5),13.8,-5.51,9.75,4.35)
  belt(edge,14.1,-6.72,9.32,3.21)
  belt([[693,-452],[749,-478],[802,-505]],12.94,0,9.8,3.13)
  belt([[585,-630],[618,-637],[656,-637],[692,-630],[725,-626],[754,-622]],12.31,0,10.12,3.28)
  belt([[670,-555],[707,-577],[755,-599]],13.2,-6.5,9.97,3.6)
  for(const [x,z] of [[318,-787],[327,-788],[333,-778],[312,-780],[447,-765],[458,-773],[470,-768],[462,-759],
    [413,-659],[427,-651],[435,-663],[551,-717],[565,-712],[582,-717],[606,-729],[616,-738],[628,-752],
    [569,-908],[563,-889],[572,-898],[699,-952],[727,-938],[767,-916],[772,-897],[727,-874],[701,-846],
    [857,-794],[873,-788],[860,-761],[871,-769],[889,-776],[747,-710],[759,-692],[773,-683],
    [644,-624],[646,-614],[635,-600],[636,-612],[828,-547],[852,-558],[876,-570],[917,-588]]){
    specimen(x,z,7.31+random()*5.51)
  }
}

function parkLanding(a,b){
  const [x,z]=world(a,b),h=heightAt(x,z),road=carriagewayHeight(x,z,h)
  return (road!==h?road:bankHeight(x,z,h,a,b,heightAt,carriagewayHeight))+.027
}

function parsonsPleasure(s){
  const oak='#66513c',rail='#978265',planks=[rail,'#8c775e','#957f63'].map(c=>new Color(c))
  const endGrain=new Color(oak)
  parksDecks.length=0
  for(const [x,z,X,Z,w,rise,y=parkLanding(x,z),Y=parkLanding(X,Z)] of crossings){
    const d=Math.hypot(X-x,Z-z),c=(X-x)/d,t=(Z-z)/d
    const bridge={x,z,d,w,c,t,y,Y,rise,entry:0,exit:0}
    const prev=parksDecks.at(-1)
    if(prev&&Math.hypot(x-prev.x-prev.d*prev.c,z-prev.z-prev.d*prev.t)<.001)
      bridge.entry=prev.exit=(prev.c*t-prev.t*c)/(1+prev.c*c+prev.t*t)
    parksDecks.push(bridge)
  }
  for(const bridge of parksDecks){
    const {x,z,w,d,c,t,y,Y,exit}=bridge,top=(u,v)=>profile(bridge,u,v)
    const base=s.level(x,z),p=placed(base,x,z,Math.atan2(-t,c),-base.height)
    if(w>5){
      // Oxford Road. The paired pecks continue across the brook.
      // Infer one segmental arch, with low capped parapets.
      const stone=material('ashlar','#ab9a7b'),cap=material('ashlar','#ccb896')
      stoneBridge(placed(p,d/2,0,0,0),{length:d,width:w,wall:stone,ringWidth:.29,
        arches:[{x:0,span:d*.35,spring:top(d/2)-1.38,rise:.93,stones:25}],
        bed:x=>top(x+d/2)-.06,base:Math.min(y,Y)-4,dress:['#b8ad92','#c0aa8f','#cdb896']})
      // Match the 5.10 m of metal on the Old Marston survey. The
      // narrow remainder forms a flush channel under each parapet.
      bridgeSurface(p,{stations:[0,d],half:2.55,level:top,stone:false})
      for(const k of D){
        const edge=k*(w/2-.17)
        p.obstacle(d/2,edge,d,.45)
        for(let j=0;j<24;j++){
          const a=j*d/24,b=(j+1)*d/24,A=top(a,edge),B=top(b,edge)
          const l=Math.hypot(b-a,B-A),pitch=Math.atan2(B-A,b-a)
          p.box((a+b)/2,(A+B)/2-.056,k*2.67,l-.003,.128,.255,'#8a8070',0,pitch)
          p.box((a+b)/2,(A+B)/2+.34,edge,l+.006,.93,.36,stone,0,pitch)
          p.box((a+b)/2,(A+B)/2+.876,edge,l-.004,.15,.45,cap,0,pitch)
        }
      }
      continue
    }
    const spans=Math.ceil(d/2.4),n=spans*10,draw=mouldings(p,640)
    for(let i=0;i<n;i++){
      const point=(j,v,h)=>[station(bridge,j/n,v),top(d*j/n)+h,v]
      const corners=[[i+.012,-w/2],[i+.012,w/2],[i+.988,w/2],[i+.988,-w/2]]
      const up=corners.map(([j,v])=>point(j,v,0)),down=corners.map(([j,v])=>point(j,v,-.128))
      draw(planks[i%3],...up)
      for(let j=0;j<4;j++){
        const l=(j+1)%4
        draw(endGrain,up[j],down[j],down[l],up[l])
      }
      draw(endGrain,...down.reverse())
    }
    for(const k of D){
      const v=k*(w/2-.09),at=i=>station(bridge,i/spans,v)
      p.obstacle((at(0)+at(spans))/2,v,at(spans)-at(0)+.155,.16)
      for(let i=0;i<=spans;i++){
        if(i===spans&&exit)break
        const u=at(i),h=top(i*d/spans)
        p.box(u,h-.48,v,.155,3.16,.155,oak)
        p.box(u,h+1.101,v,.174,.054,.174,rail)
        for(const l of [.51,1.03])p.cyl(u,h+l,v+k*.081,.019,.019,.019,iron,8,0,pi/2)
        if(k===1){
          const end=station(bridge,i/spans,-v)
          p.beam(u,h-.34,v+.11,end,h-.34,-v-.11,.19,oak)
        }
        if(i===spans)continue
        const a=at(i+1),H=top((i+1)*d/spans)
        for(const l of [-.18,.51,1.03])p.beam(u,h+l,v,a,H+l,v,l<0?.21:.085,l<0?oak:rail)
        p.beam(u,h+.05,v,a,H+.98,v,.059,oak)
        if(w<2)p.box((u+a)/2,(h+H)/2-1.02,v*.65,a-u,1.72,.18,'#473d32',0,Math.atan2(H-h,a-u))
      }
    }
  }
  // Screened banks, with a break beside the attendant's hut.
  for(const line of [[[1062,-605],[1066,-595],[1088,-595],[1089,-593],[1125,-592]],
    [[1182,-646],[1188,-613],[1191,-587]]]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],d=Math.hypot(X-x,Z-z)
      const p=placed(s,x,z,Math.atan2(z-Z,X-x),0),n=Math.ceil(d/2)
      p.obstacle(d/2,0,d,.13)
      p.box(d/2,.87,0,d,2.49,.089,'#796a50')
      p.box(d/2,2.13,0,d,.096,.177,rail)
      for(let j=0;j<=n;j++)p.box(j*d/n,.94,0,.12,2.53,.15,oak)
      for(const y of [.32,1.76])p.box(d/2,y,.074,d,.115,.06,oak)
    }
  }
  const hut=placed(s.level(1055,-603),1055,-603,.98,0)
  hut.block(0,0,5.7,3.3)
  hut.box(0,1,0,5.7,3.02,3.3,oak)
  pitched(hut,5.7,3.3,2.51,.98,oak,slate)
  for(const k of D)opening(hut,k*1.65,1.49,1.68,1.12,.84,3)
  hut.box(0,1.08,1.7,1,2.16,.12,green)
  // Keep the rollers open to punts on the river side of the walk.
  // Separate sill above the overflow, timber cheeks and iron journals
  // inferred. Set them off the same pair of piles as the bend above.
  const [a,b,y]=pleasureWalk[1],[A,B,Y]=pleasureWalk[2]
  const bearing=Math.atan2(b-B,A-a)
  const base=s.level(a,b),frame=placed(base,a,b,bearing,(y+Y)/2-base.height)
  const way=placed(frame,Math.hypot(A-a,B-b)/2,2.34,0,-.37)
  for(const k of D){
    way.box(0,-.028,k*1.21,10,.44,.18,oak)
    for(const x of [-4.65,-1.55,1.55,4.65])way.box(x,-.62,k*1.21,.19,1.73,.19,oak)
  }
  for(let j=-9;j<=9;j++){
    const x=j*.52,h=.102-.24*(j/9)**2
    way.cyl(x,h,0,.139,.139,2.32,iron,12,0,pi/2)
    for(const k of D)way.cyl(x,h,k*1.235,.049,.049,.196,iron,8,0,pi/2)
  }
}
