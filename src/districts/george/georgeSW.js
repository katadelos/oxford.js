import {framedSash} from '../../core/sash.js'
import {entrance} from '../../architecture/door.js'
import {frontage as shopfront} from './georgeSE.js'
import * as T from 'three'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {run,face,pitch,stack} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {facade,facingDepth} from '../../core/facade.js'
import {masonry,material} from '../../architecture/materials.js'

// Oxford History, Kelly's 1895/6 and 1896/7 directories, George Street.
// Footages follow the OS revision of 1900 and its later surviving plot lines.
// EA DSM minus DTM supplies the surviving ridge heights, not those of the
// 1908 Co-operative block which replaced four of these smaller traders.
const stone='#baaa90',pale='#decead',slate='#525359',rust='#9b5442',iron='#363936'
const panes=['#324348','#3e4947','#485a5e','#504c43'],sides=[-1,1],pi=Math.PI
function frontage(p,x,z,a){
  const c=Math.cos(a),t=Math.sin(a)
  const at=(u,v)=>[x+c*u-t*v,z+t*u+c*v]
  function box(u,y,v,w,h,d,col,roll=0,pitch=0){
    const [X,Z]=at(u,v)
    p.box(X,y,Z,w,h,d,col,-a,roll,pitch)
  }
  function round(u,y,v,r,R,h,col,n=10,rx=0){
    const [X,Z]=at(u,v)
    p.cyl(X,y,Z,r,R,h,col,n,0,rx,-a)
  }
  function label(text,u,y,v,w,h,bg,fg){
    const [X,Z]=at(u,v)
    p.sign(text,X,y,Z,w,h,bg,fg,pi-a)
  }
  let opening
  function body(u,v,w,d,h,col,recess=false){
    const [X,Z]=at(u,v)
    function build(x,y,z,W,H,D){
      const [A,B]=at(x,z)
      masonry(p,A,y,B,W,H,D,col,-a,col===stone?'rubble':'brick')
    }
    if(recess)opening=facade(p,w,h,-.65,(x,y,z,W,H,D)=>build(x,y,-z,W,H,D))
    const inset=recess?.16:0
    build(u,(h-.65)/2,v+inset/2,w,h+.65,d-inset)
    p.footprint(X,Z,w,d,-a)
    p.obstacle(X,Z,w,d,-a)
  }
  function roof(u,v,w,d,h,rise,col){
    const [X,Z]=at(u,v)
    p.gable(X,h,Z,w,rise,d,col,-a)
    for(const k of sides)box(u,h+rise/2,v+k*d/4,w+.25,.17,Math.hypot(d/2,rise)+.56,slate,0,k*Math.atan2(rise,d/2))
    box(u,h+rise+.1,v,w+.25,.17,.29,'#86776a')
  }
  function sash(u,y,v,w,h,n=2,trim=pale){
    const depth=opening&&v===0?opening(u,y,w,h):undefined
    framedSash(box,u,y,v,w,h,panes[0],trim,trim,n*2,4,-1,depth)
    box(u,y+h/2+.091,v-.028,w+.226,.156,.169,trim)
  }
  function arch(u,y,v,r,col){
    for(let i=0;i<17;i++){
      const b=(i+.5)*pi/17
      box(u+r*Math.cos(b),y+r*Math.sin(b),v,.22,(r+.13)*.19,.23,col,b)
    }
  }
  return {at,box,round,label,body,roof,sash,arch,cutDoor:(...args)=>opening(...args)}
}

// New numbers run westwards. The gaps at 19 and 31 m are George Street
// Place and Queen's Court. Trade fittings and display stock are inferred.
const plots=[
  // number, plot edges, frontage depth, eaves, bays, wall, joinery, legend
  [77,-57.2,-47.1,11.7,7.7,4,'#b6987d','#35443d','THE PACKET'],
  [75,-47.1,-42.7,9.1,6.6,2,'#ac755c','#4f4034',''],
  [73,-42.7,-36.3,11.3,8.84,3,'#b27e5f','#672f2a','PLUME OF FEATHERS'],
  [71,-36.3,-31.7,8.5,7.21,2,'#b39876','#345453','G. TIBBLE'],
  [69,-31.7,-26.5,10.9,7.64,2,'#9e6051','#3c4833','ODDFELLOWS ARMS'],
  [67,-26.5,-21.2,9.3,6.71,2,'#b19174','#503828',''],
  [65,-21.2,-10.4,12.2,9.07,4,rust,'#474638','OXFORD CO-OPERATIVE & INDUSTRIAL SOCIETY'],
  [63,-10.4,-4.8,8.3,7.29,2,'#bdae94','#744640','E. H. HARRIS'],
  [61,-4.8,6.2,10.1,8.23,3,'#ab704c','#4e4e36','J. CORBETT  ·  TOYS'],
  [59,6.2,17.1,25.5,11.49,4,rust,'#354448','W. F. LUCAS & CO.'],
  [47,44.8,49.1,7.6,6.62,2,rust,'#504038','A. BATTS'],
  [45,49.1,52.9,10.4,6.73,1,'#b56f50','#414d42',''],
  [43,52.9,56.5,6.2,6.9,1,'#a26249','#424136','W. WOOD'],
  [41,56.5,59.8,6.3,7.16,1,rust,'#483a32',''],
  [39,97.4,103.7,9.4,8.62,2,'#b3624a','#682d25','ROYAL CHAMPION']
]
function street(x){
  // OS city plate. Step back across George Street Place, then take
  // a steeper bearing from the school railings to the Royal Champion.
  if(x< -10.4)return 153+(x+57.2)*.184
  if(x<18)return 161.61+(x+10.4)*.055
  if(x<60)return 160.6-(x-21.6)*.184
  return 145.76-(x-97.4)*.218
}
function shop(s,[no,L,R,d,h,n,col,paint,name]){
  const x=(L+R)/2,z=(street(L)+street(R))/2,a=Math.atan2(street(R)-street(L),R-L)
  const p=s.level(x,z),f=frontage(p,x,z,a),{box,round,body,roof,sash,label}=f
  const w=(R-L)/Math.cos(a), factory=no===59, pub=[39,69,73,77].includes(no)
  body(0,d/2,w,d,h,col,true)
  if(factory){
    const [X,Z]=f.at(0,d/2)
    p.gable(X,h,Z,d,1.56,w,col,pi/2-a)
    for(const k of sides)box(k*w/4,h+.8,d/2,Math.hypot(w/2,1.56)+.34,.21,d+.36,slate,-k*.28)
    box(0,h+.27,0,w,.77,.52,stone)
    for(let j=0;j<=4;j++){
      const base=j===2?3.47:0
      box(w*(j/4-.5),(h+base)/2,-.13,.37,h-base,.36,stone)
    }
    const end=frontage(p,...f.at(w/2,d/2),a+pi/2)
    for(let i=-4;i<=4;i++)for(const y of [2.19,5.88,9.17])end.sash(i*2.62,y,0,1.68,2.31,3,stone)
  }else roof(0,d/2,w,d,h,d*(no%4===1?.23:.29),col)
  const floors=factory?3:h>=8.4?2:1
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w,y=3.45+(j+.5)*(h-3.45)/floors
    const width=Math.min(w/n*.63,factory?1.82:1.36)
    sash(u,y,0,width,Math.min(1.98,(h-3.45)/floors-.61),factory?3:2)
    if(pub||factory)f.arch(u,y+.85,-.11,width*.61,stone)
  }
  for(const y of [3.48,h-.18,h])box(0,y,0,w+.1,.15,.38,pale)
  box(0,h+.05,-.23,w,.13,.18,iron)
  round(w/2-.11,h/2,-.17,.068,.068,h,iron)
  if(!factory){
    const u=(no%4===1?1:-1)*(w/2-.61),top=h+d*.248
    box(u,top,d/2,1.07,2.88,.76,rust)
    box(u,top+1.39,d/2,1.26,.21,.94,stone)
    for(const k of sides)round(u+k*.29,top+1.89,d/2,.15,.2,.82,'#9c563b')
  }
  // Multi-tiered displays stand behind the glass, set back from the
  // transoms. The factory retains its own fittings.
  const trade={65:'grocer',47:'boots'}[no]
  if(trade){
    shopfront(p,f.at(w/2,0),f.at(-w/2,0)).shop(name,trade,paint,w>6?0:w/2-.91,false,(x,...rest)=>f.cutDoor(-x,...rest))
  }else{
    const door=w>6?0:(w/2-.81)*(no%4===1?1:-1)
    f.cutDoor(door,1.32,1.04,2.34)
    const [X,Z]=f.at(door,-.14)
    entrance(p.box,X,Z,1.04,2.34,paint,paint,.15,pi-a,true)
    box(door,2.74,-.13,1.24,.41,.29,paint)
    box(door,2.74,-.31,.94,.26,.12,panes[2])
    box(door,.03,-.35,1.49,.24,.79,stone)
    for(const [l,r] of [[-w/2,door-.68],[door+.68,w/2]]){
      const b=r-l,u=(l+r)/2
      if(b<.67)continue
      if(!name){sash(u,1.7,0,Math.min(b-.44,1.37),1.78);continue}
      box(u,1.42,-.09,b,2.85,.29,paint)
      const lights=Math.max(2,Math.round(b/.9))
      for(let j=0;j<lights;j++){
        const q=l+(j+.5)*b/lights
        box(q,1.69,-.26,b/lights-.094,1.94,.088,panes[(no+j)%4])
        box(q,2.41,-.321,b/lights-.08,.058,.077,pale)
        if(pub){
          box(q,1.34,-.32,b/lights-.14,1.03,.06,'#acaa87')
          box(q,1.9,-.34,b/lights-.14,.048,.047,'#c7a15e')
        }else for(let m=-1;m<=1;m++){
          const t=(j+m+no)%4
          box(q+m*.21,.93+t*.051,-.344,.19,.31+t*.1,.1,['#a57948','#b5a163','#a05c43','#c0af8b'][t])
        }
      }
      box(u,.69,-.29,b,.14,.33,pale)
      for(const k of sides)box(u+k*(b/2-.064),1.46,-.28,.138,2.91,.23,paint)
    }
    if(name){
      box(0,3.08,-.22,w,.62,.35,paint)
      label(name,0,3.08,-.409,w-.19,.53,paint,'#f1deae')
      box(0,3.44,-.31,w+.11,.13,.62,paint)
    }
  }
  if(pub){
    box(w/2-.41,4.09,-.83,.084,.084,1.76,iron)
    box(w/2-.41,3.52,-1.28,.11,1,.87,paint)
    for(const k of sides){
      box(w/2-.41,3.52+k*.45,-1.28,.14,.054,.9,'#bb9251')
      const [A,B]=f.at(w/2-.41+k*.063,-1.28)
      p.sign(name.split(' ').at(-1),A,3.49,B,.79,.34,paint,pale,k*pi/2-a)
    }
  }
  // Upper sashes overlook the separate courts. At Lucas the loading
  // entrance opens towards the mews beneath a projecting hoist.
  const rear=frontage(p,...f.at(0,d),a+pi)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w
    for(let j=0;j<floors;j++)
      rear.sash(u,3.48+(j+.5)*(h-3.48)/floors,0,Math.min(1.21,w/n*.62),1.62,factory?3:1)
  }
  if(factory){
    for(const k of sides){
      rear.sash(k*3.85,1.73,0,1.4,2.1,3)
      rear.box(k*1.46,1.78,-.14,.25,3.54,.33,stone)
      for(let j=0;j<6;j++)rear.box(k*(.11+j*.21),1.63,-.18,.198,3.26,.16,'#493c30')
      for(const y of [.37,2.84])rear.box(k*.68,y,-.28,1.18,.13,.12,iron)
    }
    rear.box(0,3.42,-.23,3.36,.37,.53,pale)
    rear.box(0,6.02,-1,.19,.29,2.25,iron)
    rear.box(0,5.57,-.97,.14,.14,2.11,iron,0,.48)
    rear.round(0,4.92,-1.93,.026,.026,2.14,iron,6)
    rear.label('W. F. LUCAS & CO.',0,7.61,-.14,6.16,.68,paint,pale)
  }
  if(no===77||no===39){
    const k=no===77?-1:1,end=frontage(p,...f.at(k*w/2,d/2),a+k*pi/2)
    for(let i=-1;i<=1;i++){
      end.sash(i*d*.31,1.75,0,1.68,2.17,3,paint)
      end.sash(i*d*.31,h-1.61,0,1.33,1.82)
    }
    end.box(0,3.25,-.14,d,.69,.34,paint)
    end.label(name,0,3.25,-.325,d*.77,.61,paint,pale)
  }
}

// T. G. Jackson's City of Oxford High School for Boys. The 1879 account
// describes an 84 ft hall and four classrooms, and the dated clock and
// lantern survive above the three arches of the staircase pavilion.
function school(s){
  const a=-.227,p=s.level(73,159.8),f=frontage(p,73,159.8,a)
  const {at,box,round,body,roof,sash,label,arch}=f
  body(-1.7,10.35,35.6,10.1,9.85,stone)
  roof(-1.7,10.35,35.6,10.1,9.85,4.24,stone)
  // Jackson's two rear classrooms opened in October 1895. The later
  // westward wing over the playground is absent on the 1900 plan.
  body(-16.4,17.9,7.5,5.25,8.89,stone)
  roof(-16.4,17.9,7.5,5.25,8.89,2.54,stone)
  const stair=frontage(p,...at(-22.13,13.91),a-pi/2)
  stair.body(0,1.34,4.17,2.68,8.26,stone)
  stair.roof(0,1.34,4.17,2.68,8.26,1.65,stone)
  for(const y of [1.94,4.16,6.38])stair.sash(0,y,0,1.53,1.65)
  for(const k of sides)stair.box(k*1.83,4.17,-.09,.43,8.34,.42,pale)
  const flank=frontage(p,...at(16.1,10.35),a+pi/2)
  for(const u of [-2.91,0,2.91]){
    flank.sash(u,2.77,0,2.07,2.86,3)
    flank.sash(u,7.23,0,2.07,3.69,3)
  }
  for(const y of [.6,4.56,4.88,9.68])flank.box(0,y,-.04,10.29,.18,.38,pale)
  flank.round(0,11.77,-.06,.81,.81,.22,pale,16,pi/2)
  flank.round(0,11.77,-.2,.63,.63,.1,panes[0],16,pi/2)
  for(const k of sides)flank.box(0,11.77,-.28,1.33,.086,.08,pale,k*pi/4)
  for(const u of [-17,-13.2,-9.4,-5.6,6.1,9.9,13.7]){
    sash(u,2.77,5.3,2.35,2.86,3)
    sash(u,7.23,5.3,2.42,3.69,3)
    box(u,8.24,5.04,2.58,.17,.24,pale)
  }
  for(const y of [.6,4.56,4.88,9.68,10.76])box(-1.7,y,5.3,35.9,.2,.52,pale)
  for(let j=0;j<76;j++)box(-19.2+j*.46,10.2,5.3,.16,.98,.31,stone)
  for(const u of [-18.9,-11.45,-5.18,5.18,11.69,15.66]){
    box(u,10.09,5.25,.51,1.77,.59,pale)
    round(u,11.36,5.25,.04,.26,.88,stone)
  }
  for(const u of [-15.6,12.07]){
    box(u,13.82,10.43,1.11,4.4,1.04,stone)
    for(const y of [15.73,16.12])box(u,y,10.43,1.39,.24,1.29,pale)
  }

  const back=frontage(p,...at(-1.7,15.4),a+pi)
  for(let i=-4;i<=4;i++){
    if(i<3)back.sash(i*3.85,7.27,0,2.36,3.72,3)
    if(i<3&&i!==0)back.sash(i*3.85,2.68,0,2.21,2.54,3)
  }
  back.box(0,1.62,-.07,2.26,3.24,.21,'#544134')
  for(const k of sides)back.box(k*1.21,1.63,-.18,.19,3.26,.32,pale)
  back.box(0,3.37,-.29,2.92,.22,.95,pale)
  const yardReturn=frontage(p,...at(-16.4,20.525),a+pi)
  for(const u of [-1.83,1.83])for(const y of [2.46,6.64]){
    yardReturn.sash(u,y,0,2.43,2.93,3)
    yardReturn.box(u,y+.67,-.18,2.57,.12,.19,pale)
  }
  for(const y of [.61,4.46,8.66])yardReturn.box(0,y,-.03,7.77,.2,.42,pale)
  for(const u of [-3.52,0,3.52]){
    yardReturn.box(u,4.36,-.17,.42,8.72,.43,stone)
    yardReturn.box(u,1.02,-.28,.58,2.04,.53,pale)
  }
  for(const k of sides){
    const end=frontage(p,...at(-16.4+k*3.75,17.96),a+k*pi/2)
    for(const y of [2.46,6.64])end.sash(k===1?0:-.87,y,0,1.89,2.93,2)
    end.box(0,4.46,-.03,5.19,.2,.42,pale)
    end.round(1.98*k,4.39,-.24,.091,.091,8.78,iron)
  }
  // Recessed arcade, projecting upper floor and cross-gabled front.
  body(0,4.43,9.13,1.75,10.2,stone)
  box(0,7.19,1.87,9.14,6.03,3.76,stone)
  for(const k of sides)body(k*4.18,1.82,.78,3.64,4.4,stone)
  for(const u of [-3,0,3]){
    const r=u===0?1.31:.91
    box(u,1.69,3.48,2*r,3.44,.18,'#493927')
    for(let i=-4;i<=4;i++)box(u+i*r*.21,1.52,3.32,r*.2,3.04,.14,'#614936')
    box(u,3.26,3.33,2*r,.57,.14,panes[0])
    arch(u,2.83,-.07,r,pale)
    for(let j=-8;j<=8;j++){
      const t=j/8,h=4.41-2.83-r*Math.sqrt(1-t*t)
      box(u+r*t,4.41-h/2,0,r*.13,h,.36,stone)
    }
  }
  for(const u of [-4.24,-1.71,1.71,4.24]){
    box(u,1.91,0,.66,4.82,.93,stone)
    for(const y of [.34,.63,2.75,2.94])box(u,y,0,.83,.16,1.07,pale)
    p.block(...at(u,0),.69,.89,false)
  }
  for(const y of [4.3,4.62,9.83,10.16])box(0,y,0,9.59,.21,.72,pale)
  sash(0,7.17,0,4.33,4.06,6)
  for(const y of [6.42,8.08])box(0,y,-.19,4.43,.16,.23,pale)
  arch(0,8.07,-.24,.58,pale)
  for(const k of sides){
    box(k*3.34,7.11,-.14,1.34,2.12,.29,pale)
    box(k*3.34,7.11,-.32,1.09,1.88,.14,stone)
    for(const j of sides)box(k*3.34+j*.36,8.53,-.24,.89,.14,.29,pale,-j*.52)
    round(k*3.34,5.83,-.23,.24,.05,.54,pale,5)
  }
  const [X,Z]=at(0,3.62)
  p.gable(X,10.17,Z,7.24,5.27,9.16,stone,pi/2-a)
  for(const k of sides){
    box(2.29*k,12.81,3.62,7.21,.21,7.54,slate,-k*.855)
    box(2.29*k,12.88,-.17,7.19,.28,.43,pale,-k*.855)
    for(const u of [1.49,2.16]){
      const h=5.25-u*1.12
      box(k*u,10.17+h/2,-.24,.22,h,.44,pale)
      round(k*u,10.36+h,-.22,.135,.135,.29,pale)
    }
    label(k>0?'18':'80',k*1.86,10.98,-.18,.55,.55,stone,'#705e44')
  }
  box(0,12.79,-.17,2.68,2.56,.38,pale)
  box(0,12.79,-.39,2.31,2.25,.09,'#43667a')
  round(0,12.79,-.47,1.08,1.08,.1,pale,32,pi/2)
  round(0,12.79,-.53,.78,.78,.1,'#3c5973',32,pi/2)
  for(let j=0;j<12;j++){
    const b=j*pi/6
    box(.94*Math.sin(b),12.79+.94*Math.cos(b),-.56,.068,.2,.1,iron,-b)
    box(.34*Math.sin(b),12.79+.34*Math.cos(b),-.61,.046,.49,.059,'#c9ae72',-b)
  }
  box(-.32,12.97,-.69,.85,.083,.08,pale,-.5)
  box(.15,13.03,-.68,.61,.1,.08,pale,1.02)
  round(0,15.68,0,.2,.18,.48,pale)

  // Two octagonal stages, lead caps and iron weather vane.
  for(const [y,r] of [[15.1,1.38],[17.62,1.02]]){
    round(0,y,7,r,r,1.83,'#38424a',8)
    round(0,y-.91,7,r+.17,r+.17,.17,'#4e595f',8)
    for(let j=0;j<8;j++){
      const b=j*pi/4
      round(r*Math.sin(b),y,7+r*Math.cos(b),.084,.084,1.94,stone,6)
    }
    round(0,y+1.29,7,r*.61,r+.31,.89,'#4e595f',8)
  }
  round(0,19.81,7,.071,.73,1.11,'#4e595f',8)
  round(0,20.94,7,.035,.069,1.39,iron)
  box(0,21.27,7,1.15,.055,.07,iron)
  // OS 1900 school plan (Oxford History, boys_high_school.html):
  // the railings run on the street line from No. 41 to the Champion.
  const rail=frontage(p,71.18,151.38,Math.atan2(145.76-153.65,97.4-59.8))
  for(const k of sides){
    const start=k===1?2.23:-11.62,end=k===1?26.82:-2.23
    const u=(start+end)/2,w=end-start
    rail.body(u,0,w,.47,.61,stone)
    for(const y of [.7,1.41,1.84])rail.box(u,y,0,w,.066,.088,iron)
    for(let j=start;j<end;j+=.18){
      rail.box(j,1.31,0,.036,1.35,.041,iron)
      rail.round(j,2.02,0,.009,.059,.18,iron,4)
    }
    rail.body(k*2.23,0,.86,.86,2.52,stone)
    for(const y of [.46,2.12,2.48])rail.box(k*2.23,y,0,1,.17,1,pale)
    const [x,z]=rail.at(k*2.23,0)
    rail.round(k*2.23,2.61,0,.17,.29,.22,pale,8)
    p.ball(x,2.89,z,.24,.26,.24,pale)
  }
}

// Kelly 1896/7 (Oxford History, shops_1895.html) puts Queen's Court
// between the hairdresser and the Punch Bowl. OS 1900, Worcester Street
// fig.10 shows the narrow throat and its turn into the open yard.
// Oxford Drinker, Four-Candles-scaled.jpg (Feb 2022) gives the local
// pattern of long 6/6 sashes under five pale wedges. The modern pub is
// an analogue only. Its shop divisions and turret are not period evidence.
export function southWestShops(){
  const s=run(44.8,street(44.8),21.6,street(21.6))
  const width=s.w,depth=7.8,eaves=9.5,base=-1,wall=material('brick','#a8614c')
  const roof={rise:2.04,cover:material('slate',slate)}
  const model=building(s,{id:'george/south-west/49-57',period:1897,width,depth,eaves,wall,roof,base,
    source:'Kelly 1896/7 via Oxford History. OS 1900 Worcester Street fig.10. Oxford Drinker, Feb 2022, Four-Candles-scaled.jpg.',
    inferred:'Repetition of the modern sash pattern, shop widths, paint, lettering, rear openings and roof section.'})
  const scale=width/(44.8-21.6),at=x=>(33.2-x)*scale
  const centre=at(31.3),gap=2.4*scale,head=3
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  front.cut(centre,(base+head)/2,gap,head-base)
  rear.cut(-centre,(base+head)/2,gap,head-base)
  model.part('queens-court',{kind:'passage',x:centre,y:head/2,width:gap,height:head})
  s.footprint(0,-depth/2,width,depth)
  for(const [l,r] of [[at(44.8),at(32.5)],[at(30.1),at(21.6)]]){
    const x=(l+r)/2
    const edge=r===at(21.6)?facingDepth:0
    s.box(x-edge/2,(base+eaves)/2,-depth/2,r-l-edge,eaves-base,depth-2*facingDepth,wall)
    s.obstacle(x,-depth/2,r-l,depth)
  }
  s.box(centre,(head+eaves)/2,-depth/2,gap,eaves-head,depth-2*facingDepth,wall)
  for(const z of [-.12,-2.62,-5.18,-7.68])s.box(centre,head-.08,z,gap,.16,.23,'#524531')
  for(const k of sides)s.box(centre+k*(gap/2-.036),head/2,-depth/2,.072,head,depth,'#786452')
  s.box(centre,head+.22,.044,gap,.44,.24,iron)
  s.sign('QUEEN’S COURT',centre,head+.22,.17,gap-.31,.32,iron,pale)
  pitch(s,0,eaves,-depth/2,width,depth,roof.rise,roof.cover,wall,[-1])
  const end=face(s,width/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base,eaves,rise:roof.rise,wall})
  const lane=model.elevation('george-street-place',end,{width:depth,top:eaves+roof.rise})
  lane.door({id:'delivery',x:2.23,width:1.26,height:2.27,kind:'boarded',paint:'#3c4947'})
  lane.opening({id:'bench',x:-1.57,y:1.87,width:1.74,height:1.5,kind:'fixed',lights:4,rows:3})
  for(const x of [-1.82,1.82])for(const y of [5.07,8.02])
    lane.opening({id:'lane-'+x+'-'+y,x,y,width:1.08,height:1.62,kind:'sash'})
  lane.opening({id:'loft',x:0,y:10.08,width:.79,height:.93,kind:'casement',lights:2})
  s.box(0,eaves-.11,.062,width,.27,.29,'#594b3e')
  s.box(0,eaves,.184,width,.12,.17,iron)
  for(const x of [at(40.5),at(25.6)])stack(s,x,11.37,-depth/2,3,wall)

  // Both leaves have three panes across. The five wedges fan out from
  // the narrower head of the box, with a slightly wider central stone.
  const quad=mouldings(front),joints=[-1,-.61,-.23,.23,.61,1]
  const voussoir=new T.Color(pale)
  for(const [i,station] of [43.6,41.44,38.97,36.76,34.12,31.3,28.31,25.57,22.98].entries()){
    const x=at(station)
    for(const [j,y,height] of [[1,5.07,1.91],[2,8.02,1.72]]){
      const id='sash-'+j+'-'+i
      front.opening({id,x,y,width:1.06,height,kind:'sash',lights:3,rows:4})
      rear.opening({id,x:-x,y,width:.98,height:height-.26,kind:'sash',lights:2,rows:4})
      const h=y+height/2+.053
      for(let n=0;n<5;n++){
        const a=joints[n]+.009,b=joints[n+1]-.009
        quad(voussoir,[x+.57*a,h,.039],[x+.57*b,h,.039],[x+.82*b,h+.446,.039],[x+.82*a,h+.446,.039])
      }
    }
  }
  for(const x of [at(44.66),at(32.64),at(21.74)]){
    s.cyl(x,eaves/2,.135,.053,.053,eaves,iron,10)
    for(const y of [.46,3.88,6.72,9.16])s.cyl(x,y,.135,.083,.083,.086,iron,10)
  }
  for(const [no,a,b,name,tint,trade,entry] of [
    [51,40.5,36.1,'C. LARDNER','#536444','jars',-1],
    [53,36.1,32.5,'H. BRYANT','#31433a','barber',1],
    [55,30.1,25.6,'PUNCH BOWL','#572f2a','pub',-1],
    [57,25.6,21.6,'J. T. TIMMS','#3c4947',null,1]
  ]){
    const x=at((a+b)/2),w=at(b)-at(a)
    front.shop({id:'shop-'+no,x,width:w,name,tint,trade,entry,arched:no===55,return:'square'})
    rear.door({id:'yard-'+no,x:-x+.88,width:.94,height:2.12,kind:'boarded',paint:tint})
    rear.opening({id:'workroom-'+no,x:-x-.81,y:1.59,width:1.04,height:1.36,kind:'sash'})
    if(no===55){
      const u=x-w/2+.37
      s.box(u,4.3,.75,.074,.074,1.65,iron)
      s.box(u,3.75,1.29,.081,1.05,.87,tint)
      for(const k of sides)face(s,u+k*.048,1.29,k*pi/2).sign('PUNCH BOWL',0,3.75,0,.85,.29,tint,pale)
    }
    // Timms's lanterns. Keep the chimney, brass objective and slide
    // carrier inside the plate, with space to load from the aisle.
    if(no===57)for(const u of [x-1.35,x-.66,x+.03]){
      s.box(u,.86,.338,.44,.39,.287,iron)
      s.cyl(u,1.19,.33,.084,.11,.27,iron,10)
      s.cyl(u,.87,.499,.105,.11,.128,'#bd914f',12,0,pi/2)
      s.cyl(u,.87,.569,.074,.074,.018,panes[0],12,0,pi/2)
      s.box(u,.87,.441,.595,.152,.038,'#9a7744')
    }
  }
  front.door({id:'house-49',x:at(43.9),width:1.02,height:2.23,paint:'#514032',fanlight:'square',fanHeight:.4})
  front.opening({id:'parlour',x:at(41.93),y:1.79,width:1.39,height:1.89,kind:'sash'})
  rear.door({id:'yard-49',x:-at(43.9),width:.97,height:2.16,paint:'#514032'})
  rear.opening({id:'kitchen',x:-at(41.93),y:1.57,width:1.12,height:1.46,kind:'sash'})
}

export function georgeSW(s){
  for(const plot of plots)shop(s,plot)
  southWestShops()
  school(s)
  mews(s)
}

// The 1900 OS (Oxford Archaeology, Worcester Street, fig 10) shows long
// rear ranges at the Packet and the co-operative shops. Preserve the
// unroofed strips and the passage into Queen's Court between 53 and 55.
// Baselines below run along the exposed face of each outbuilding.
function mews(s){
  const timber='#63503a',red='#97543c',buff='#b18d69'
  function range(x,z,X,Z,d,h,col,bays,loft=false){
    const a=Math.atan2(Z-z,X-x),w=Math.hypot(X-x,Z-z)
    const p=s.level((x+X)/2,(z+Z)/2)
    const f=frontage(p,(x+X)/2,(z+Z)/2,a)
    f.body(0,d/2,w,d,h,col,true)
    f.roof(0,d/2,w,d,h,d*.256,col)
    f.box(0,.37,-.06,w,.69,.15,'#877663')
    f.box(0,h,-.14,w,.19,.34,iron)
    for(const k of sides){
      f.round(k*(w/2-.16),h/2,-.19,.073,.083,h,iron)
      f.box(k*(w/2-.23),.66,-.18,.36,1.32,.41,stone)
    }
    const step=w/bays
    for(let i=0;i<bays;i++){
      const u=(i-(bays-1)/2)*step
      if(i===Math.floor(bays/2)){
        const width=Math.min(step-.48,loft?2.88:1.57),height=loft?2.65:2.27
        const leaves=loft?16:9
        for(let j=0;j<leaves;j++)
          f.box(u+width*((j+.5)/leaves-.5),height/2,-.19,width/leaves-.013,height,.12,j%3?timber:'#514133')
        for(const k of sides){
          f.box(u+k*width/2,height/2,-.23,.13,height,.23,stone)
          for(const y of [.43,height-.38])f.box(u+k*width*.26,y,-.28,width*.39,.093,.068,iron)
        }
        f.box(u,height+.1,-.19,width+.47,.22,.44,pale)
        if(loft){
          f.box(u,4.09,-.13,1.59,2.04,.29,timber)
          for(const y of [3.48,4.65])f.box(u,y,-.31,1.56,.1,.085,iron)
          f.box(u,5.24,-.64,.18,.23,1.49,iron)
          f.round(u,4.36,-1.29,.023,.023,1.73,iron,6)
        }
      }else{
        f.sash(u,1.61,0,Math.min(1.49,step*.54),1.41,2,stone)
        if(h>4.7)f.sash(u,h-1.38,0,1.12,1.37,1,stone)
      }
    }
    if(h>4.9){
      f.box(-w*.32,h+d*.25,d/2,.84,2.13,.88,red)
      f.box(-w*.32,h+d*.25+1.05,d/2,1.02,.19,1.08,stone)
      f.round(-w*.32,h+d*.25+1.49,d/2,.17,.2,.79,red)
    }
    return f
  }

  // Mount Court, south side of the mews. The angled return follows
  // the turn towards the canal bridge, leaving the cartway clear.
  range(-58.76,188.42,-49.82,190.04,5.16,5.68,buff,3,true)
  range(-63.64,191.91,-59.01,188.63,4.26,4.13,red,2)
  range(18.16,201.37,14.87,212.11,5.13,5.04,red,4)
  range(6.08,209.09,9.63,210.18,3.57,3.12,buff,2)

  // Detached schoolyard ranges on the 1900 inset. Keep a passage
  // between the two groups for the entrance off Bulwarks Alley.
  range(26.47,184.12,27.94,191.43,3.88,3.57,red,3)
  range(27.58,189.24,31.11,188.39,2.92,3.03,buff,2)
  range(39.12,199.37,43.89,207.34,4.49,4.19,stone,3)
  range(79.42,195.16,83.68,204.61,4.16,4.82,red,3)
  range(83.76,204.78,89.69,202.32,4.48,3.64,stone,2)

  // Packet stable court and its west return on Worcester Street.
  range(-45.6,182.06,-57.9,179.96,7.6,5.67,buff,3,true)
  range(-57.96,171.84,-57.98,165.84,3.57,3.14,red,2)
  range(-48.36,166.84,-48.98,172.09,3.31,3.64,stone,2)
  range(-40.2,180.06,-44.42,179.33,10.48,4.62,red,2)
  // Co-op back stores with a narrow break in front of the adjoining yard.
  range(-33.3,184.39,-38.89,183.38,13.2,4.42,stone,2)
  range(-27.7,185.4,-32.97,184.45,7.62,5.24,red,2)
  range(-12.2,187.62,-27.45,185.45,9.91,5.86,buff,4,true)
  range(-3.81,188.77,-11.96,187.65,11.2,4.62,red,3)
  range(3.48,189.62,-3.61,188.81,7.73,5.64,stone,2,true)
  // Shorter returns at Queen's Court and the carpenter's yard.
  range(30.72,177.93,23.67,179.02,5.22,3.55,red,2)
  range(37.28,176.71,34.6,177.09,6.64,3.13,stone,1)
  range(47.27,175.07,44.19,175.57,5.84,3.41,buff,1)
  range(53.65,174,47.76,174.97,5.63,4.39,red,2)
  range(32.72,182.75,41.52,180.76,3.07,3.02,stone,3)
  // New Inn Hall Street side of the Royal Champion, leaving the rear
  // passage and the school's eastern court open.
  range(108.91,154.02,111.24,159.01,7.91,4.16,buff,2)
  range(111.24,159.01,118.29,174.09,9.05,6.09,red,5)
  range(114.75,178.55,103.25,182.68,2.09,4.14,buff,3)

  function wall(x,z,X,Z,h){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
    const f=frontage(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,a)
    f.body(0,0,w,.34,h,red)
    f.box(0,h+.07,0,w+.16,.14,.49,stone)
    const n=Math.ceil(w/4.36)
    for(let i=0;i<=n;i++)f.box(w*(i/n-.5),h/2,0,.49,h+.27,.53,buff)
  }
  wall(-33.12,168.09,-34.62,178.27,1.84)
  wall(-22.34,170.06,-23.52,176.01,1.53)
  wall(-5.46,169.72,-6.34,177.26,1.85)
  wall(4.76,172.41,3.93,189.29,1.93)
  wall(21.44,180.37,54.59,174.87,1.93)
  wall(21.41,180.57,21.92,191.49,2.12)
  wall(22.08,191.51,24.02,194.81,2.06)
  wall(27.45,200.65,39.43,221.03,2.06)
  wall(42.9,219.14,79.2,202.96,2.16)
  for(const [x,z] of [[24.02,194.81],[27.45,200.65],[39.43,221.03],[42.9,219.14]]){
    const pier=frontage(s.level(x,z),x,z,-.42)
    pier.body(0,0,.71,.71,2.53,red)
    for(const y of [.38,2.35,2.61])pier.box(0,y,0,.88,.16,.88,stone)
  }
  wall(88.25,177.01,103.05,172.82,2.12)

  // Casks outside the two licensed yards, sacks and timber under cover.
  for(const [x,z,n] of [[-53,168,5],[-42.62,166.64,4],[26.61,173.27,3],[102.92,175.43,4]]){
    const p=s.level(x,z)
    for(let j=0;j<n;j++){
      const X=x+j%3*.83,Z=z+Math.floor(j/3)*.85
      p.cyl(X,.52,Z,.34,.39,1.08,timber,12)
      for(const y of [.12,.37,.87])p.cyl(X,y,Z,.4-y*.045,.4-y*.045,.068,iron,12)
      p.block(X,Z,.74,.74,false)
    }
  }
  const stack=s.level(-17.6,174.61)
  for(let j=0;j<9;j++)stack.ball(-18.66+j%3*.79,.35+Math.floor(j/3)*.54,174.91,.49,.38,.56,'#b49d73')
  stack.block(-17.86,174.91,2.46,1.1,false)
  const boards=s.level(51.86,165.96)
  for(let j=0;j<7;j++)boards.box(51.86,.16+j*.11,165.96,3.17,.097,.69,j%2?'#ae845a':'#ba956a',.15)
  boards.block(51.86,165.96,3.17,.69,false)
}
