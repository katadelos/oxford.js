import * as T from 'three'
import {entrance} from '../../activity/doors.js'
import {framedSash} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {marketAngle} from '../../survey/marketSurvey.js'

const cream='#e5dabf',ash='#c7b597',chalk='#d8ccb3',slate='#525454',brick='#9b6552'
const wine='#5c3429',iron='#333934',oak='#60402c',glass='#3d4c4f',gold='#ead098'
const pi=Math.PI

// A sash in a wall facing +z, -z or either return.
function sash(s,x,y,z,w,h,a=0,lit=false){
  const box=(u,v,t,W,H,D,c)=>s.box(x+u*Math.cos(a)+t*Math.sin(a),y+v,z+t*Math.cos(a)-u*Math.sin(a),W,H,D,c,a)
  box(0,0,.04,w+.16,h+.17,.14,cream)
  box(0,0,.12,w,h,.04,lit?{display:glass}:glass)
  box(0,0,.16,w,.065,.05,cream)
  for(const d of [-1,1]){
    box(0,d*h*.25,.16,w,.03,.04,cream)
    box(w*d/6,0,.16,.034,h,.04,cream)
  }
  box(0,-h/2-.09,.12,w+.36,.14,.35,ash)
}

export function backElevation(s,x,z,w,h){
  const n=Math.max(1,Math.floor(w/2.3))
  s.box(x,h-.12,z-.11,w,.18,.25,oak)
  s.box(x,h,z-.22,w,.14,.14,iron)
  s.box(x-w/2+.25,h/2,z-.21,.1,h,.12,iron)
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    if(!j){
      s.box(u,1.1,z-.08,1.24,2.35,.16,oak)
      s.box(u,1.1,z-.18,1.01,2.17,.1,iron)
      for(const v of [.53,1.49])s.box(u,v,z-.24,.85,.77,.08,oak)
      s.box(u,2.35,z-.1,1.45,.19,.34,ash)
    }else sash(s,u,1.81,z,1.03,1.41,pi)
    for(let y=4.62;y<h-.85;y+=2.8)sash(s,u,y,z,1.03,1.56,pi,j===1)
  }
}

function range(s,x,z,w,d,h,r,c){
  s.box(x,h/2-.48,z,w,h+.96,d,c)
  s.block(x,z,w,d)
  s.gable(x,h,z,w,r,d,c)
  for(const k of [-1,1])s.box(x,h+r/2,z+k*d/4,w+.08,.13,Math.hypot(d/2,r)+.2,slate,0,0,k*Math.atan2(2*r,d))
  backElevation(s,x,z-d/2,w,h)
}

// Malcolm Graham, Oxoniensia XLIV (1979) p.83, plan of the passage
// shoulders behind the High shops. Roof lights and fittings are inferred.
export function passageFittings(s,portals,shoulder,front){
  const d=shoulder-35,mid=35+d/2
  for(let i=0;i<3;i++){
    const a=portals[i]+2,b=portals[i+1]-2,w=b-a,x=(a+b)/2
    range(s,x,mid,w,d,4.36,1.26,i===0?brick:chalk)
    // Short transverse roof lights. Leave a service margin at each end.
    for(const k of [-1,1]){
      const angle=k*Math.atan2(2.52,d)
      s.box(x,5.1,mid+k*d/4,w-2,.09,2.37,'#839392',0,0,angle)
      for(let j=0;j<=8;j++)s.box(x+(j/8-.5)*(w-2),5.16,mid+k*d/4,.07,.08,2.51,iron,0,0,angle)
    }
  }
  for(const [i,x] of portals.entries()){
    const depth=front-35
    s.box(x,-.079,35+depth/2,4,.208,depth,'#a89b89')
    for(let j=1;j<22;j++)s.box(x,.028,35+j*depth/22,3.67,.009,.017,'#695f51')
    for(const k of [-1,1]){
      s.box(x+k*1.89,1.69,mid,.22,4.13,d,ash)
      s.block(x+k*1.89,mid,.22,d)
      s.box(x+k*1.65,.03,35+depth/2,.19,.018,depth,'#72665a')
      const paint=[iron,wine,'#35474c','#334a3c'][i]
      for(const z of [mid,shoulder+2.46,front-2.64]){
        const panel=(u,y,t,w,h,l,c)=>s.box(x+k*u,y,z+t,w,h,l,c)
        panel(1.74,1.49,0,.17,3.05,3.82,paint)
        panel(1.64,1.72,0,.06,1.97,3.57,{display:'#374448'})
        for(const y of [.16,.69,2.29,2.76,3.02])panel(1.59,y,0,.17,.08,3.9,oak)
        for(let j=-3;j<=3;j++)panel(1.59,1.7,j*.59,.07,2.06,.052,paint)
        // Trades on either side carry their displays round the corner.
        // Drapery, flasks, china, a dyer’s swatches and books.
        const trade=2*i+(k>0?1:0)
        panel(1.57,1.47,0,.24,.062,3.44,oak)
        for(let j=-2;j<=2;j++){
          const t=j*.59,y=.75+(j%2===0?.75:0)
          const c=[ash,wine,oak,'#b29163','#3f594f'][(j+i+3)%5]
          const pot=(v,r,R,h,col)=>s.cyl(x+k*1.56,y+v,z+t,r,R,h,col)
          if(trade===1){
            pot(.17,.033,.09,.34,gold)
            pot(.35,.2,.2,.043,c)
            pot(.44,.12,.16,.15,c)
            s.ball(x+k*1.43,y+.43,z+t,.035,.054,.075,cream)
          }else if(trade===3){
            pot(.19,.114,.118,.38,'#3a4c37')
            pot(.43,.042,.11,.1,'#3a4c37')
            pot(.55,.038,.038,.14,oak)
            pot(.18,.123,.123,.15,cream)
          }else if(trade===4){
            pot(.07,.17,.095,.14,cream)
            pot(.19,.071,.17,.12,cream)
            pot(.29,.095,.071,.08,'#617783')
            pot(.12,.166,.166,.025,'#617783')
          }else if(trade===2){
            for(let n=0;n<4;n++)panel(1.56,y+.047+n*.095,t,.12,.087,.46,[ash,wine,c,cream][n])
          }else{
            for(let n=-2;n<=2;n++){
              const h=.29+.044*((j+n+6)%4)
              panel(1.58,y+h/2,t+n*.092,.17,h,.083,n%2?wine:c)
              panel(1.49,y+h*.73,t+n*.092,.026,.02,.081,gold)
            }
          }
        }
      }
      s.box(x+k*.96,4.09,mid,2.15,.11,d,'#899798',0,-k*.32)
      for(let j=0;j<=6;j++)s.beam(x,4.45,35+d*j/6,x+2*k,3.76,35+d*j/6,.094,iron)
    }
    s.box(x,4.45,mid,.13,.13,d,iron)
    for(const z of [mid,front-2.64]){
      s.box(x,3.57,z,.052,1.01,.052,iron)
      s.cyl(x,3.17,z,.09,.31,.19,iron)
      s.ball(x,2.99,z,.17,.19,.17,{gas:'#ffe4a0'})
    }
  }
}

// Oxford History, The High 17, 18: Frith postcard (1907), coach office
// through 1912, corner incorporated in 1895. OS city inset and EA 1 m DSM
// at SP5145 0623. The return north of b=264 is about 8–10 m high.
// The uniform high surface to its south obscures the historic roofs.
// Back wings, service doors and fittings reconstructed.
export function mitre(s,left,front){
  const end=44.7,office=left+2.9,corner=end-4.7
  range(s,(office+left)/2,front-7,office-left,14,10.2,2.1,chalk)
  range(s,24.55,36.3,1.9,2.6,5.32,.82,brick)
  range(s,(office+corner)/2,front-5.9,corner-office,11.8,9.82,2.3,chalk)
  mitreCorner(s,front,end)
  const b=(x,y,f,w,h,d,c)=>s.box(x,y,front+f,w,h,d,c)
  const middle=(office+left)/2
  for(const y of [5.17,8.33])sash(s,middle,y,front,1.49,1.83)
  for(const y of [3.4,6.77,10.19])b(middle,y,.09,office-left,.19,.31,ash)
  b(middle,1.55,.09,2.86,3.31,.27,iron)
  b(middle-.49,1.75,.26,1.5,1.91,.13,{display:glass})
  b(middle+.78,1.37,.26,.9,2.68,.11,wine)
  b(middle+.78,1.82,.32,.75,1.28,.07,glass)
  for(let j=0;j<5;j++)b(middle-1.2+j*.36,1.73,.34,.04,1.98,.045,cream)
  s.sign('COACH  OFFICE',middle,3.02,front+.3,2.87,.42,iron,gold)
  // Double canted bays over the dining room, then the square oriel
  // beside the raised, rusticated corner. Frith's view faces northeast.
  for(const x of [28.85,33.34,37.72]){
    const square=x>36
    for(const y of [5.02,8.15]){
      b(x,y,.49,square?3.86:2.13,3.14,1.1,chalk)
      if(square){
        for(const d of [-1,1])sash(s,x+d*.68,y,front+1.04,1.13,1.81)
      }else{
        sash(s,x,y,front+1.04,1.48,1.81)
        for(const k of [-1,1]){
          s.box(x+k*1.25,y,front+.23,1.48,3.14,1.23,chalk,k*.79)
          sash(s,x+k*1.69,y,front+.66,1.01,1.81,k*.79)
        }
      }
    }
    for(const y of [3.56,6.49,9.47,10.27]){
      b(x,y,.55,square?4.18:2.21,.17,1.26,cream)
      if(!square)for(const k of [-1,1])s.box(x+k*1.55,y,front+.55,1.61,.17,.25,cream,k*.79)
    }
    b(x,9.92,.49,square?3.86:2.13,.73,1.1,chalk)
  }
  for(const y of [3.33,9.72,12.51])b(42.35,y,.09,4.9,.22,.36,cream)
  for(let j=0;j<20;j++)for(const x of [40.27,44.42])b(x,3.58+j*.45,.085,.43+j%2*.19,.42,.26,cream)
  for(const x of [41.37,43.39])sash(s,x,5,front,1.17,1.88)
  sash(s,42.35,8.03,front,2.03,1.73)
  sash(s,42.35,11.12,front,1.47,1.51)
  // Flush leaded hotel canopy with an iron balustrade and glazed returns.
  for(const [x,w] of [[30.14,7.28],[38.04,4.08],[42.39,4.55]]){
    b(x,1.56,.12,w,3.29,.26,oak)
    b(x,1.72,.28,w-.26,2.22,.1,{display:'#354347'})
    const n=Math.ceil(w/.49)
    for(let j=0;j<=n;j++)b(x+(j/n-.5)*(w-.26),1.72,.36,.052,2.31,.07,cream)
    for(const y of [.6,1.4,2.16,2.84])b(x,y,.38,w-.19,.067,.07,cream)
    for(const d of [-1,1])b(x+d*(w/2-.12),1.59,.36,.22,3.24,.27,iron)
  }
  b(34.89,1.45,.051,2.26,3.21,.12,iron)
  for(const d of [-1,1]){
    b(34.89+d*.51,1.36,.19,.93,2.75,.17,wine)
    b(34.89+d*.51,1.82,.31,.74,1.43,.08,glass)
    b(34.89+d*.11,1.13,.37,.055,.47,.06,gold)
  }
  b(33.25,3.19,.98,13.55,.17,2.26,iron)
  for(const y of [3.32,3.84])b(33.25,y,2.06,13.55,.068,.071,iron)
  for(let j=0;j<40;j++)b(26.61+j*.34,3.57,2.06,.043,.55,.062,iron)
  for(const x of [26.68,33.73,36.02,39.83])s.beam(x,2.51,front+.25,x,3.14,front+2,.083,iron)
  s.sign('THE  MITRE',34.89,3.22,front+2.16,3.27,.4,iron,gold)
  for(const x of [25.48,31.26,39.55]){
    const h=13.3
    b(x,h-1.64,-5.45,.67,3.78,1.58,brick)
    b(x,h+.29,-5.45,.86,.15,1.73,ash)
    for(const z of [-6,-5.45,-4.9])s.cyl(x,h+.65,front+z,.14,.17,.62,brick)
  }
  // Frith shows the lantern just below the fine ironwork on the canopy.
  for(let i=0;i<39;i++){
    const x=26.78+i*.34
    for(const k of [-1,1])s.beam(x,3.62,front+2.064,x+k*.161,3.78,front+2.064,.028,iron)
  }
  b(34.89,2.97,1.64,.044,.43,.044,iron)
  s.cyl(34.89,2.72,front+1.64,.18,.13,.37,{gas:'#f9deae'},6)
  s.cyl(34.89,2.95,front+1.64,.047,.23,.143,iron,6)
  s.cyl(34.89,2.49,front+1.64,.153,.047,.092,iron,6)
  // Rear court and a lower kitchen range alongside the last passage.
  range(s,29.27,34.46,7.54,7.95,8.43,2.22,brick)
  range(s,27.58,27.74,4.16,5.49,6.45,1.28,ash)
  range(s,35.42,37.41,5.11,5.12,6.1,1.64,ash)
  s.box(35.7,-.18,30.25,11.75,.44,9.3,'#938570')
  s.box(31.2,9.41,33.88,1.53,3.76,.78,brick)
  s.box(31.2,11.35,33.88,1.66,.17,.9,ash)
  for(const x of [30.76,31.2,31.64])s.cyl(x,11.76,33.88,.14,.18,.71,brick)
  for(const x of [34.05,34.98,35.91]){
    s.cyl(x,.35,34.1,.42,.36,.57,oak,12)
    s.cyl(x,.92,34.1,.36,.42,.57,oak,12)
    for(const y of [.31,.99])s.cyl(x,y,34.1,.41,.41,.058,iron,12)
    s.block(x,34.1,.81,.81,false)
  }
  for(const z of [32.04,34.48,37.01])for(const y of [2.01,4.86,7.19])sash(s,33.04,y,z,1.14,1.44,pi/2)
}

// The former No.18/1 Turl was incorporated in 1895. Oxford History,
// High Street, 17–18: Frith 1907, 1901 and 1911 censuses, and the 1868
// sale (private Turl entrance). Use the surviving sash rhythm and hipped
// return from the 2026 corner photo and Earth at 452,272. The service
// elevation, door details and ground-floor joinery are reconstructed.
function mitreCorner(s,front,end){
  // The two surveys meet at the High corner. Looking at the Turl face
  // from All Saints, positive x goes NORTH. Keep every depth to the west.
  const turn=pi/2+.034+marketAngle
  const t=placed(s,end,front,turn,0)
  const length=15.9,h=12.48
  const width=4.7,depth=(width*Math.cos(turn)+length)/Math.sin(turn)
  // Two street faces, a splayed west wall and a short northern end.
  // The private entrance needs a deep return behind the jambs.
  const run=length-.64
  t.box(run/2,h/2-.45,-2.17,run,h+.9,4.34,chalk)
  t.block(run/2,-2.17,run,4.34)
  s.box(end-width/2,h/2-.45,front-.41,width,h+.9,.82,chalk)
  s.block(end-width/2,front-.41,width,.82)
  s.box(end-width+.29,h/2-.45,front-depth/2,.58,h+.9,depth,chalk)
  s.block(end-width+.29,front-depth/2,.58,depth)
  const backWidth=width*Math.sin(turn)+depth*Math.cos(turn)
  t.box(length-.32,h/2-.45,-backWidth/2,.64,h+.9,backWidth,chalk)
  t.block(length-.32,-backWidth/2,.64,backWidth)
  // Four slate planes with a short southern hip and a wider northern
  // hip. The ridge follows the taper of the plot, not the High.
  const a=[-.12,h,.14],b=[length+.14,h,.14],c=[length+.14,h,-backWidth-.13]
  const d=[-width*Math.cos(turn)-.13,h,-width*Math.sin(turn)-.11]
  const u=[2.16,h+1.56,-2.52],v=[length-3.58,h+1.56,-3.47]
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute([a,b,v,a,v,u,b,c,v,c,d,u,c,u,v,d,a,u].flat(),3))
  roof.computeVertexNormals()
  const hip=new T.Mesh(roof,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  hip.castShadow=hip.receiveShadow=true
  t.add(hip)
  for(const [p,q] of [[a,u],[b,v],[c,v],[d,u],[u,v]])t.beam(...p,...q,.115,'#66686a')
  t.box(length/2,h-.03,.036,length+.19,.18,.19,iron)
  t.cyl(8.26,6.21,.086,.051,.051,12.48,iron,8)
  t.box(8.26,12.18,.091,.21,.23,.2,iron)
  // The long blank panel separates the corner lights from the three
  // closely spaced stacks at the rear. Quoins wrap around the corner.
  for(let j=0;j<20;j++)t.box(.16,3.58+j*.45,.032,j%2?.32:.49,.42,.13,cream)
  for(const x of [1.05,7.19,10.28,13.85]){
    for(const [y,height] of [[4.94,1.94],[8.02,1.77],[11.12,1.48]])
      framedSash(t.box,x,y,0,1.17,height,glass,cream,ash,3,4)
  }
  t.box(.96,9.72,.052,2.01,.21,.25,cream)
  t.box(7.93,3.18,.036,16.04,.24,.26,iron)
  t.sign('TURL STREET',1.25,3.51,.083,2.18,.301,iron,cream)
  // Panelled dado and small-paned coffee-room lights below the fascia.
  for(const [x,w,n] of [[2.88,5.32,5],[10.34,3.26,3],[13.81,3.34,3]]){
    const pitch=w/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*pitch-w/2
      t.box(u,.393,.023,pitch-.018,.845,.134,wine)
      t.box(u,.414,.094,pitch-.14,.531,.041,oak)
      t.box(u,.414,.116,pitch-.234,.433,.033,wine)
      framedSash(t.box,u,1.922,0,pitch-.17,2.074,glass,iron,oak,2,4)
    }
    for(const k of [-1,1]){
      const u=x+k*w/2
      t.box(u,1.56,.084,.155,3.14,.23,iron)
      for(const y of [.26,2.91])t.box(u,y,.1,.23,.195,.28,oak)
    }
  }
  entrance(t.box,7.13,.016,1.23,2.39,wine,cream)
  for(const k of [-1,1]){
    t.box(7.13+k*.83,1.36,.041,.19,2.68,.184,ash)
    t.box(7.13+k*.83,2.57,.09,.29,.196,.25,cream)
    t.beam(7.13+k*.89,2.61,.13,7.13,2.98,.13,.107,cream)
  }
  t.box(7.13,.084,.139,1.92,.156,.39,ash)
  t.box(7.13,2.69,.035,1.98,.134,.278,cream)
  // The lower range north of the hipped roof abuts 2 Turl Street.
  const wing=placed(t,length,0,0,0)
  range(wing,3.59,-3.79,7.18,7.58,7.54,2.27,brick)
  for(const x of [1.34,3.61,5.86]){
    for(const y of [3.67,6.06])framedSash(wing.box,x,y,0,1.13,1.48,glass,cream,ash,3,4)
    if(x!==3.61)framedSash(wing.box,x,1.46,0,1.22,1.58,glass,cream,ash,3,4)
  }
  entrance(wing.box,3.61,0,1.04,2.18,oak,ash)
  wing.box(3.59,2.59,.025,7.18,.13,.19,ash)
  wing.box(3.59,7.49,.057,7.29,.18,.23,iron)
  wing.cyl(6.96,3.73,.08,.058,.058,7.55,iron,8)
  const north=placed(t,length,-backWidth/2,pi/2,0)
  for(const x of [-1.82,.92])framedSash(north.box,x,10.95,0,1.02,1.44,glass,cream,ash,3,4)
  north.box(0,h-.08,.01,backWidth,.169,.236,iron)
  // Short sash returns above the roof of the dining rooms.
  for(const z of [front-7.6,front-11.1,front-14.39])sash(s,end-width,11.22,z,.94,1.32,-pi/2)
  t.box(9.94,13.03,-5.23,1.57,3.58,.77,brick)
  for(const y of [14.43,14.79])t.box(9.94,y,-5.23,1.71,.154,.89,ash)
  for(const x of [9.48,9.94,10.4])t.cyl(x,15.14,-5.23,.133,.171,.65,brick,9)
}
