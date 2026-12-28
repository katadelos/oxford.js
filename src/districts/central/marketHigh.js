import {books} from '../../architecture/bookDisplay.js'
import {parcels} from '../../architecture/drapery.js'
import {bottle,china} from '../../architecture/shopVessels.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {innPaving} from './mitreYard.js'
import {facade} from '../../core/facade.js'
import {cornerLights,diningLights} from './mitreWindows.js'
import {crown} from './marketJoinery.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {course} from '../../architecture/geometry/moulding.js'
import * as T from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {face,gradedSill,groundLevel,pitch} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {marketAngle,passageTop} from '../../survey/marketSurvey.js'

const cream='#e5dabf',ash='#c7b597',chalk='#d8ccb3',slate='#525454',brick='#9b6552'
const wine='#5c3429',iron='#333934',oak='#60402c',glass='#3d4c4f',gold='#ead098'
const pi=Math.PI

const marketSource='M. Graham, Oxoniensia XLIV (1979), p.83. OS city plate, Covered Market.'
const mitreSource='Oxford History, 17–18 High Street. Frith postcard, 1907. POX0101602, 1907. OS city plate and EA surface at SP5145 0623.'
const joinery={kind:'sash',trim:cream,glass,sill:ash,lights:3,rows:4}

export function backElevation(model,s,x,z,w,h){
  const f=model.elevation('rear',face(s,x,z,pi),{width:w,top:h,skin:true})
  const n=Math.max(1,Math.floor(w/2.3))
  f.box(0,h-.12,.027,w,.18,.143,material('wood',oak))
  eavesGutter(f,w,h-.045)
  const pipe=w/2-.214
  fallPipe(f,pipe,h-.045,groundLevel(f,pipe))
  for(let j=0;j<n;j++){
    const u=w*(.5-(j+.5)/n)
    if(!j){
      const width=Math.min(1.01,w-.38)
      const sill=gradedSill(f,u,width,.151)
      f.door({id:'service',x:u,width,sill,height:2.21-sill,kind:'boarded',paint:oak,trim:ash})
      f.box(u,2.35,.1,1.45,.19,.34,ash)
    }else f.opening({...joinery,id:'ground-'+j,x:u,y:1.81,width:1.03,height:1.41})
    for(let floor=1,y=4.62;y<h-.85;y+=2.8,floor++)
      f.opening({...joinery,id:floor+'-'+j,x:u,y,width:1.03,height:1.56,glass:j===1?{display:glass}:glass})
  }
}

export function marketRange(s,{id,centre:[x,z],width:w,depth:d,eaves:h,rise:r,wall,source=mitreSource,inn=false}){
  const frame=face(s,x,z+d/2)
  const model=building(frame,{id,period:inn?1907:1909,width:w,depth:d,eaves:h,base:-.96,
    source,inferred:'Service doors, roof sections, rear windows and wings.',wall,roof:{kind:'pitched',rise:r,cover:slate}})
  const front=inn?.16:0
  if(inn)frame.cut=facade(frame,w,h,-.96,wall)
  frame.box(0,h/2-.48,(-d+.16-front)/2,w,h+.96,d-.16-front,wall)
  frame.block(0,-d/2,w,d)
  pitch(frame,0,h,-d/2,w,d,r,slate,wall)
  backElevation(model,frame,0,-d,w,h)
  return {model,frame}
}

// Malcolm Graham, Oxoniensia XLIV (1979) p.83, plan of the passage
// shoulders behind the High shops. Roof lights and fittings are inferred.
export function passageFittings(market,portals,shoulder,front,avenues){
  const d=shoulder-35,mid=35+d/2
  const workshops=[
    {id:'high-street/market/workshop-1',wall:material('brick',brick)},
    {id:'high-street/market/workshop-2',wall:material('ashlar',chalk)},
    {id:'high-street/market/workshop-3',wall:material('ashlar',chalk)}
  ]
  for(const [i,plot] of workshops.entries()){
    const a=portals[i]+2,b=portals[i+1]-2,w=b-a,x=(a+b)/2
    const {frame}=marketRange(market,{...plot,centre:[x,mid],width:w,depth:d,eaves:4.36,rise:1.26,source:marketSource})
    // Short transverse roof lights. Leave a service margin at each end.
    for(const k of [-1,1]){
      const angle=k*Math.atan2(2.52,d)
      frame.box(0,5.1,-d/2+k*d/4,w-2,.09,2.37,'#839392',0,0,angle)
      for(let j=0;j<=8;j++)frame.box((j/8-.5)*(w-2),5.16,-d/2+k*d/4,.07,.08,2.51,iron,0,0,angle)
    }
  }
  for(const [i,s] of avenues.entries()){
    const depth=front-35,mid=-depth+d/2
    // Break joints across the passage rather than spanning the whole
    // width with one stone. Carry the outer three courses up to the High.
    const flags=['#a89b89','#b1a28c','#a79984','#a09584','#aa9f8e']
    const lengths=[0,-2.24/3,-4.48/3,-2.24]
    for(let j=1;j<=19;j++)lengths.push(-2.24-(depth-2.24)*j/19)
    s.box(0,-.091,-depth/2,4,.19,depth,'#5e5447')
    for(let j=1;j<lengths.length;j++){
      const a=lengths[j],b=lengths[j-1],y=passageTop(front+a),Y=passageTop(front+b)
      const slope=-Math.atan2(Y-y,b-a),z=(a+b)/2,length=Math.hypot(b-a,Y-y)
      const joints=j%2?[-1.55,-.54,.54,1.55]:[-1.55,-1.03,0,1.03,1.55]
      for(let k=1;k<joints.length;k++){
        const p=joints[k-1],q=joints[k]
        s.box((p+q)/2,(y+Y)/2-.058,z,q-p-.008,.116,length-.007,flags[(j*3+k+i)%flags.length],0,0,slope)
      }
      for(const k of [-1,1])s.box(k*1.65,(y+Y)/2-.044,z,.19,.097,length-.005,'#72665a',0,0,slope)
    }
    for(const k of [-1,1]){
      s.box(k*1.89,1.69,mid,.22,4.13,d,ash)
      s.block(k*1.89,mid,.22,d)
      const paint=[iron,wine,'#35474c','#334a3c'][i]
      for(const z of [mid,shoulder-front+2.46,-2.64]){
        const panel=(u,y,t,w,h,l,c)=>s.box(k*u,y,z+t,w,h,l,c)
        // Keep a lit transom above the lining. The shallow shelves and goods
        // stand in front of it and behind one continuous clear plate.
        panel(1.755,1.49,0,.102,3.05,3.82,paint)
        panel(1.692,2.369,0,.024,.674,3.57,{display:'#374448'})
        panel(1.681,1.484,0,.024,1.583,3.57,material('wood','#573f30'))
        const shelf=face(s,k*1.568,z,-k*pi/2)
        clearPane(face(shelf,0,.241),0,1.72,3.54,1.97)
        for(const y of [.16,.69,2.29,2.76,3.02])panel(1.559,y,0,.24,.08,3.9,oak)
        for(let j=-3;j<=3;j++)panel(1.453,1.7,j*.59,.044,2.06,.052,paint)
        // Centre each group between the stiles. Both ranks stand on
        // the boards, 1.45 m from the centreline at their closest.
        const trade=2*i+(k>0?1:0)
        panel(1.57,1.47,0,.24,.062,3.57,oak)
        for(let j=0;j<6;j++)for(let row=0;row<2;row++){
          if((j+row+(z===mid?0:1))%3===0)continue
          const x=(j-2.5)*.59,y=row?1.501:.73,n=j+3*row+i
          if(trade===1||trade===4){
            china(shelf,x-.108,y,0,n,.59)
            china(shelf,x+.103,y,0,n+1,.53)
          }
          else if(trade===3){
            for(const l of [-1,0,1])bottle(shelf,x+l*.128,y,0,n+(l?1:0),false,l?.94:1.12)
          }else if(trade===2||trade===0)parcels(shelf,x,y,n,false,.167,0)
          else books(shelf,x,y,n,true)
        }
      }
      s.box(k*.96,4.09,mid,2.15,.11,d,'#899798',0,-k*.32)
      for(let j=0;j<=6;j++)s.beam(0,4.45,-depth+d*j/6,2*k,3.76,-depth+d*j/6,.094,iron)
    }
    s.box(0,4.45,mid,.13,.13,d,iron)
    for(const z of [mid,-2.64]){
      s.box(0,3.57,z,.052,1.01,.052,iron)
      s.cyl(0,3.17,z,.09,.31,.19,iron)
      s.ball(0,2.99,z,.17,.19,.17,{gas:'#ffe4a0'})
    }
  }
}

// Frith shows small scallops and finials running round the exposed
// edge of the canopy. Repeat each pair of curls in the same iron batch.
function railing(f){
  const bar={width:.019,depth:.024,colour:iron}
  for(const k of [-1,1]){
    ironBar(f,[[0,.028,0],[k*.158,.222,0],[k*.158,.335,0],[k*.114,.398,0],
      [k*.056,.381,0],[k*.043,.317,0],[k*.081,.305,0]],bar)
    ironBar(f,[[0,.513,0],[k*.092,.601,0],[0,.718,0]],bar)
  }
  ironBar(f,[[0,0,0],[0,.743,0]],bar)
}

// Oxford History, The High 17, 18: Frith postcard (1907), coach office
// through 1912, corner incorporated in 1895. OS city inset and EA 1 m DSM
// at SP5145 0623. The return north of b=264 is about 8–10 m high.
// The uniform high surface to its south obscures the historic roofs.
// Back wings, service doors and fittings reconstructed.
export function mitre(s,left,front){
  const end=44.7,office=left+2.9,corner=end-4.7
  const middle=(office+left)/2,mid=(office+corner)/2
  const {model:coach,frame:officePlane}=marketRange(s,{inn:true,id:'high-street/17',centre:[middle,front-7],
    width:office-left,depth:14,eaves:10.2,rise:2.1,wall:material('ashlar',chalk)})
  const officeFront=coach.elevation('front',officePlane)
  marketRange(s,{inn:true,id:'high-street/17/annexe',centre:[24.55,36.3],
    width:1.9,depth:2.6,eaves:5.32,rise:.82,wall:material('brick',brick)})
  const {model:hotel,frame:hotelPlane}=marketRange(s,{inn:true,id:'high-street/18',centre:[mid,front-5.9],
    width:corner-office,depth:11.8,eaves:9.82,rise:2.3,wall:material('ashlar',chalk)})
  const dining=hotel.elevation('front',hotelPlane)
  const high=mitreCorner(s,front,end)
  const b=(x,y,z,w,h,d,c)=>dining.box(x-mid,y,z,w,h,d,c)
  for(const [i,y] of [5.17,8.33].entries())
    officeFront.opening({...joinery,id:'room-'+(i+1),x:0,y,width:1.49,height:1.83})
  crown(officeFront,0,9.892,.05,office-left,true)
  for(const y of [3.4,6.77,10.19])officeFront.box(0,y,.09,office-left,.19,.31,ash)
  officeFront.box(-.55,.37,.09,1.76,.75,.27,iron)
  officeFront.box(-.55,2.98,.09,1.76,.51,.27,iron)
  officeFront.opening({id:'ticket-window',kind:'fixed',x:-.55,y:1.75,width:1.55,height:1.91,
    lights:4,rows:2,trim:cream,sill:iron,glass})
  officeFront.door({id:'coach-office',x:.78,width:.9,height:2.13,sill:gradedSill(officeFront,.78,.9,.167),z:-.043,kind:'glazed',
    fanlight:'square',fanHeight:.47,paint:wine,trim:iron})
  officeFront.sign('GREAT WESTERN RAILWAY',-.55,1.67,.18,1.39,.204,wine,gold)
  officeFront.sign('COACH  OFFICE',0,3.02,.3,2.87,.42,iron,gold)
  // Double canted bays over the dining room, then the square oriel
  // beside the raised, rusticated corner. Frith's view faces northeast.
  for(const [i,x] of [28.85,33.34,37.72].entries()){
    const square=x>36
    const r=square?1.93:2.11,a=square?r:1.065,u=x-mid
    for(const y of [6.42,9.44,10.16]){
      const path=[[u-r,y,0],[u-a,y,1.039],[u+a,y,1.039],[u+r,y,0]]
      course(dining,new T.Color(ash),path,[[0,0],[.117,0],[.127,.05],[.169,.103],[.169,.148],[.019,.177]])
    }
    dining.bay({id:'bay-'+(i+1),x:x-mid,width:square?3.86:4.22,frontWidth:square?3.86:2.13,
      base:3.45,top:10.27,projection:1.04,lights:square?2:1,aperture:square?1.13:1.48,mullion:.23,
      returnLights:square?0:1,returnAperture:1.01,columns:3,returnColumns:2,rows:4,surround:chalk,trim:cream,
      tiers:[5.02,8.15].map(y=>({y,height:1.81})),courses:[3.56,6.49,9.47,10.27]})
  }
  crown(high,0,12.174,.05,4.86,true)
  for(const y of [3.23,9.72,12.51]){
    const length=y===9.72?2.01:15.9
    course(high,new T.Color(y===3.23?iron:ash),[[-2.35,y,0],[2.35,y,0],
      [2.35+length*Math.cos(pi/2+.034+marketAngle),y,-length*Math.sin(pi/2+.034+marketAngle)]],
      [[0,-.097],[.111,-.097],[.158,-.044],[.158,.018],[.216,.018],[.216,.092],[0,.116]])
  }
  for(let j=0;j<20;j++)for(const x of [40.27,44.42])high.box(x-42.35,3.58+j*.45,.085,.43+j%2*.19,.42,.26,cream)
  for(const x of [-.98,1.04])high.opening({...joinery,id:x<0?'left':'right',x,y:5,width:1.17,height:1.88,lights:2,rows:2})
  high.opening({...joinery,id:'upper',x:0,y:11.12,width:1.147,height:1.405,lights:3})
  cornerLights(high)
  diningLights(dining,30.14-mid,7.28,3,'dining')
  diningLights(dining,38.04-mid,3.92,2,'lounge')
  dining.door({id:'hotel',x:34.89-mid,width:1.86,height:2.62,paired:true,kind:'glazed',paint:wine,trim:iron,z:-.045})
  const foot=gradedSill(dining,34.89-mid,2.38,.07,.87)
  const steps=Math.max(1,Math.ceil((.108-foot)/.176))
  for(let i=0;i<steps;i++){
    const y=.108-(.108-foot)*i/steps
    b(34.89,y-.179,.136+.282*i,2.11+i*.071,.358,.322,ash)
  }
  dining.part('canopy',{kind:'canopy',x:33.25-mid,y:3.19,width:13.55,height:.17,projection:2.11})
  b(33.25,3.19,.98,13.55,.17,2.26,iron)
  for(const y of [3.32,3.84])b(33.25,y,2.06,13.55,.068,.071,iron)
  const scrolls=Array.from({length:39},(_,j)=>({x:26.785+j*.34-mid,y:3.313,z:2.064}))
  repeatRelief(dining,scrolls,railing)
  for(const k of [-1,1]){
    const g=face(dining,33.25+k*6.661-mid,2.064,k*pi/2)
    repeatRelief(g,Array.from({length:5},(_,i)=>({x:k*(.17+i*.34),y:3.313})),railing)
    for(const y of [3.32,3.84])g.box(k*.927,y,0,1.854,.068,.071,iron)
  }
  for(const x of [26.68,33.73,36.02,39.83])dining.beam(x-mid,2.51,.25,x-mid,3.14,2,.083,iron)
  dining.sign('THE  MITRE',34.89-mid,3.22,2.16,3.27,.4,iron,gold)
  for(const x of [25.48,31.26,39.55]){
    const h=13.3
    b(x,h-1.64,-5.45,.67,3.78,1.58,brick)
    b(x,h+.29,-5.45,.86,.15,1.73,ash)
    dining.flue(x-mid,h+.96,-5.45)
    for(const z of [-6,-5.45,-4.9])dining.cyl(x-mid,h+.65,z,.109,.143,.62,brick,8)
  }
  // Frith shows the lantern just below the fine ironwork on the canopy.
  const lantern=retain(dining,'canopy-lantern')
  lantern.box(34.89-mid,2.982,1.64,.047,.448,.047,iron)
  lantern.cyl(34.89-mid,2.72,1.64,.18,.13,.37,{gas:'#f9deae'},6)
  lantern.cyl(34.89-mid,2.95,1.64,.047,.23,.143,iron,6)
  lantern.cyl(34.89-mid,2.49,1.64,.153,.047,.092,iron,6)
  // Rear court and a lower kitchen range alongside the last passage.
  const {model:court,frame:courtPlane}=marketRange(s,{inn:true,id:'high-street/18/court',centre:[29.27,34.46],
    width:7.54,depth:7.95,eaves:8.43,rise:2.22,wall:material('brick',brick)})
  marketRange(s,{inn:true,id:'high-street/18/kitchen',centre:[27.58,27.74],
    width:4.16,depth:5.49,eaves:6.45,rise:1.28,wall:material('ashlar',ash)})
  marketRange(s,{inn:true,id:'high-street/18/service',centre:[35.51,37.32],
    width:4.94,depth:4.96,eaves:6.1,rise:1.64,wall:material('ashlar',ash)})
  innPaving(s)
  courtPlane.box(1.93,9.41,-4.555,1.53,3.76,.78,brick)
  courtPlane.box(1.93,11.35,-4.555,1.66,.17,.9,ash)
  for(const x of [30.76,31.2,31.64])courtPlane.cyl(x-29.27,11.76,-4.555,.109,.143,.71,brick,8)
  // Chocks on the service apron keep the casks off the wet flags.
  const y=groundLevel(s,34.59,34.1)+.144
  for(const z of [33.89,34.31])s.box(34.59,y-.048,z,2.75,.096,.169,oak)
  for(const x of [33.66,34.59,35.52]){
    s.cyl(x,y+.285,34.1,.42,.36,.57,oak,12)
    s.cyl(x,y+.855,34.1,.36,.42,.57,oak,12)
    for(const h of [.245,.925])s.cyl(x,y+h,34.1,.41,.41,.058,iron,12)
    s.box(x,y-.189,34.1,.743,.19,.77,ash)
    s.block(x,34.1,.84,.84,false)
  }
  courtPlane.flue(1.93,12.115,-4.555)
  const courtSide=court.elevation('court',face(s,33.04,34.46,pi/2),{width:7.95})
  for(const [i,z] of [32.04,34.48,37.01].entries())for(const [j,y] of [2.01,4.86,7.19].entries())
    courtSide.opening({...joinery,id:j+'-'+i,x:34.46-z,y,width:1.14,height:1.44})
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
  const length=15.9,h=12.48
  const width=4.7,depth=(width*Math.cos(turn)+length)/Math.sin(turn)
  // Two street faces, a splayed west wall and a short northern end.
  // The private entrance needs a deep return behind the jambs.
  const plane=face(s,end-width/2,front)
  const hotel=building(plane,{id:'high-street/18/turl',period:1907,source:mitreSource,
    inferred:'Corner taper, door details and ground floor joinery.',width,depth,eaves:h,base:-.9,
    wall:material('ashlar',chalk),roof:{kind:'hipped',rise:1.56,cover:slate}})
  const high=hotel.elevation('front',plane,{skin:true})
  const t=placed(plane,width/2,0,turn,0)
  const street=hotel.elevation('turl',face(t,length/2,0),{width:length,base:3.11,skin:true})
  // Keep the coffee-room dado and the private step under the projecting
  // string course. Only 0.7–0.8 m of flagging remains at this pinch point.
  const run=length-.42,inset=.274
  const lowerFace=face(t,0,-inset)
  const coffee=hotel.elevation('coffee-room',face(lowerFace,length/2,0),{width:length,top:3.11,skin:true})
  t.box(run/2+.09,(h+3.11)/2,-2.25,run-.18,h-3.11,4.18,chalk)
  lowerFace.box(run/2+.09,1.105,-2.25,run-.18,4.01,4.18,chalk)
  lowerFace.block(run/2,-2.17,run,4.34)
  plane.box(-.19,h/2-.45,-.49,width-.38,h+.9,.66,chalk)
  plane.block(0,-.41,width,.82)
  plane.box(-width/2+.37,h/2-.45,-depth/2,.42,h+.9,depth-.36,chalk)
  plane.block(-width/2+.29,-depth/2,.58,depth)
  const backWidth=width*Math.sin(turn)+depth*Math.cos(turn)
  t.box(length-.29,h/2-.45,-backWidth/2,.26,h+.9,backWidth-.32,chalk)
  t.block(length-.21,-backWidth/2,.42,backWidth)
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
  t.cyl(8.26,7.852,.086,.051,.051,9.256,iron,8)
  t.beam(8.26,3.224,.086,8.26,2.947,.086-inset,.102,iron)
  const foot=groundLevel(lowerFace,8.26)
  lowerFace.cyl(8.26,(2.947+foot)/2,.086,.051,.051,2.947-foot,iron,8)
  t.box(8.26,12.18,.091,.21,.23,.2,iron)
  const drain=retain(t,'corner-downpipe')
  for(const y of [4.21,7.13,10.18])drain.box(8.26,y,.054,.158,.049,.194,iron)
  // The long blank panel separates the corner lights from the three
  // closely spaced stacks at the rear. Quoins wrap around the corner.
  for(let j=0;j<20;j++)t.box(.16,3.58+j*.45,.032,j%2?.32:.49,.42,.13,cream)
  for(const [i,x] of [1.05,7.19,10.28,13.85].entries()){
    for(const [j,[y,height]] of [[4.94,1.94],[8.02,1.77],[11.12,1.48]].entries())
      street.opening({...joinery,id:'room-'+(j+1)+'-'+(i+1),x:x-length/2,y,width:1.17,height})
  }
  crown(street,0,h-.306,.05,length+.12,true)
  for(const x of [1.05,7.19,10.28,13.85])for(const y of [5.944,8.933,11.889])
    crown(street,x-length/2,y,0,1.381)
  t.box(7.93,3.08,-.121,16.04,.122,.342,iron)
  t.sign('TURL STREET',1.25,3.51,.083,2.18,.301,iron,cream)
  // Panelled dado and small-paned coffee-room lights below the fascia.
  for(const [i,[x,w,n]] of [[2.88,5.32,5],[10.34,3.26,3],[13.81,3.34,3]].entries()){
    const pitch=w/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*pitch-w/2
      lowerFace.box(u,.393,.023,pitch-.018,.845,.134,wine)
      lowerFace.box(u,.414,.094,pitch-.14,.531,.041,oak)
      lowerFace.box(u,.414,.116,pitch-.234,.433,.033,wine)
      coffee.opening({...joinery,id:'coffee-'+(i+1)+'-'+(j+1),x:u-length/2,y:1.922,width:.91,height:2.074,lights:2,trim:iron,sill:oak})
    }
    for(const k of [-1,1]){
      const u=x+k*w/2
      lowerFace.box(u,1.56,.084,.155,3.14,.23,iron)
      for(const y of [.26,2.91])lowerFace.box(u,y,.1,.23,.195,.28,oak)
    }
  }
  const step=gradedSill(lowerFace,7.13,1.92,.172)
  coffee.door({id:'private',x:7.13-length/2,width:1.23,height:2.51-step,sill:step,z:-.043,paint:wine,trim:cream})
  for(const k of [-1,1]){
    lowerFace.box(7.13+k*.83,1.36,.041,.19,2.68,.184,ash)
    lowerFace.box(7.13+k*.83,2.57,.09,.29,.196,.25,cream)
    lowerFace.beam(7.13+k*.89,2.61,.13,7.13,2.98,.13,.107,cream)
  }
  lowerFace.box(7.13,step-.228,.139,1.92,.452,.39,ash)
  lowerFace.box(7.13,2.69,.035,1.98,.134,.278,cream)
  // The lower range north of the hipped roof abuts 2 Turl Street.
  const wing=placed(t,length,0,0,0)
  const {model:annexe,frame:wingPlane}=marketRange(wing,{inn:true,id:'high-street/18/turl-wing',centre:[3.59,-3.79],
    width:7.18,depth:7.58,eaves:7.54,rise:2.27,wall:material('brick',brick)})
  const lower=annexe.elevation('front',wingPlane)
  for(const [i,u] of [1.34,3.61,5.86].entries()){
    const x=u-3.59
    for(const [j,y] of [3.67,6.06].entries())lower.opening({...joinery,id:'upper-'+j+'-'+i,x,y,width:1.13,height:1.48})
    if(i!==1)lower.opening({...joinery,id:'ground-'+i,x,y:1.46,width:1.22,height:1.58})
  }
  lower.door({id:'wing',x:.02,width:1.04,height:2.18,sill:gradedSill(lower,.02,1.04,.16),z:-.046,paint:oak,trim:ash})
  lower.box(0,2.59,.025,7.18,.13,.19,ash)
  lower.box(0,7.49,.057,7.29,.18,.23,iron)
  lower.cyl(3.37,3.73,.08,.058,.058,7.55,iron,8)
  const north=placed(t,length,-backWidth/2,pi/2,0)
  const back=hotel.elevation('north',north,{width:backWidth,skin:true})
  for(const x of [-1.82,.92])back.opening({...joinery,id:x<0?'left':'right',x,y:10.95,width:1.02,height:1.44})
  north.box(0,h-.08,.01,backWidth,.169,.236,iron)
  // Short sash returns above the roof of the dining rooms.
  const west=hotel.elevation('west',face(s,end-width,front-depth/2,-pi/2),{width:depth,skin:true})
  for(const [i,z] of [7.6,11.1,14.39].entries())
    west.opening({...joinery,id:'return-'+(i+1),x:depth/2-z,y:11.22,width:.94,height:1.32})
  t.box(9.94,13.03,-5.23,1.57,3.58,.77,brick)
  for(const y of [14.43,14.79])t.box(9.94,y,-5.23,1.71,.154,.89,ash)
  for(const x of [9.48,9.94,10.4])t.cyl(x,15.14,-5.23,.109,.143,.65,brick,8)
  t.flue(9.94,15.465,-5.23)
  return high
}
