import * as T from 'three'
import {placed,retain} from '../../core/placement.js'
import {cooperative,kingStore,serviceRow,waltonFront} from './jerichoWaltonShops.js'
import {crossGable} from '../../architecture/gable.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {jerichoPoint} from '../../survey/westStreetSurvey.js'
import {face,sash,door,opening,arch,sides,pi,trim,slate,iron,pane} from '../../architecture/range.js'

// Oxford History, Walton Street in 1861 (St Paul's district, book 2,
// and St Giles) gives 36–48 up to King, 49–55 to Jericho, 56–60 to
// Cranham. Jericho Online, “A suburb of Victorian Oxford”, and “50
// Years of Jericho”. Retain the pre-cinema plots at 58. The North
// Oxford Kinema only opened in March 1913 (Cinema Treasures 15819).
// OS Jericho 25-inch, axes rotated 51° along Walton. Earth plans and
// obliques at 222° from the NE, EA 1m DSM−DTM across the front range
// (ridges 8–12m). Replaced elevations, rear roofs, fascia colours and
// fittings are interpretations. Trades use Kelly’s 1911, Walton Street west.
const red='#a55c44',clay='#8a503d',stock='#b3986e',pale='#dbcaaa',white='#ded9c8'
const wood=['#374743','#694032','#353b44','#503428','#52503e']
const a=-51*pi/180,c=Math.cos(a),r=Math.sin(a)
const point=(u,v)=>[-220+c*u+r*v,-540-r*u+c*v]
function range(s,x,z,X,Z){
  const [A,B]=point((x+X)/2,(z+Z)/2),yaw=a+Math.atan2(z-Z,X-x)
  const f=placed(s.level(A,B),A,B,yaw,0)
  f.w=Math.hypot(X-x,Z-z)
  f.site=placed(s,A,B,yaw,0)
  return f
}
function frontage(s,number,u,U,v,h,t,col,n,depth=9.15,corner){
  return waltonFront(range(s,U,v,u,v),number,n,depth,h,t,col,corner)
}
function cottages(s,id,u,v,U,V,n,d,h,col){
  serviceRow(range(s,u,v,U,V),id,n,d,h,col)
}
function wing(s,id,u,v,U,V,d,h,col){
  serviceRow(range(s,u,v,U,V),id,1,d,h,col,true)
}
function wall(s,u,v,U,V){
  const f=range(s,u,v,U,V),p=f.site
  p.box(0,.542,0,f.w,1.984,.219,material('brick',clay))
  p.box(0,1.57,0,f.w+.03,.119,.267,reliefColour(stock,'brick'))
  p.obstacle(0,0,f.w,.219)
}
// Oxford History, Higgins family (St Sepulchre's), Jericho House
// photograph and 1890s account. Attfield's business occupied both
// buildings. Keep the lower corner, splayed bay and hipped roof.
// Colour of the bar joinery and opening of the side door inferred.
function publicHouse(s){
  const f=range(s,-69.64,10.13,-75.82,10.13)
  const plan=[[-3.09,1.33],[-1.76,0],[3.09,0],[3.09,10.62],[-3.09,10.62]]
  const contour=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,z)))
  const g=new T.ExtrudeGeometry(contour,{depth:7.72,bevelEnabled:false})
  const walls=new T.Mesh(g.rotateX(-pi/2),new T.MeshLambertMaterial({color:white}))
  walls.position.y=-.51
  walls.castShadow=walls.receiveShadow=true
  f.add(walls)
  f.block(0,-5.98,6.18,9.29)
  f.block(.665,-.665,4.85,1.33)
  const vertices=[]
  for(let i=0;i<plan.length;i++){
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length]
    vertices.push(x,7.21,-z,X,7.21,-Z,0,9.04,-5.3)
    for(const h of [3.45,7.12])f.beam(x,h,-z,X,h,-Z,.185,h===7.12?iron:trim)
  }
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  roof.computeVertexNormals()
  const m=new T.Mesh(roof,new T.MeshLambertMaterial({color:slate}))
  m.castShadow=m.receiveShadow=true
  f.add(m)
  const corner=face(f,-2.425,-.665,-pi/4),side=face(f,-3.09,-5.98,-pi/2)
  for(const x of [-.57,1.89])sash(f,x,5.22,1.07,1.88,2)
  for(const x of [-1.63,1.72])sash(side,x,5.22,1.15,1.88,2)
  sash(corner,0,5.22,1.02,1.86,2)
  opening(corner,0,1.77,.98,1.74,2,2)
  corner.cyl(0,2.64,.112,.478,.478,.061,pane,18,0,pi/2)
  arch(corner,0,2.66,.56,.48)
  opening(f,.39,1.94,2.69,2.12,4,2)
  opening(side,-1.43,1.94,2.65,2.12,4,2)
  door(side,2.62)
  for(const [p,x,w] of [[corner,0,1.884],[f,.665,4.85],[side,-2.02,5.26],[side,4.03,1.24]])
    p.box(x,.049,.046,w,.788,.116,wood[2])
  const tall=frontage(s,57,-82.17,-75.82,10.13,9.63,2.1,white,1,10.63)
  tall.box(0,6.21,.109,6.35,.24,.37,trim)
  // Return the iron guards into the masonry outside the sash boxes.
  for(const x of [-1.59,1.59])for(const y of [3.8,7.63]){
    for(const k of sides){
      for(const level of [y,y+.33])tall.box(x+k*.61,level,.139,.053,.056,.348,iron)
      tall.box(x+k*.61,y+.18,.29,.053,.47,.067,iron)
      tall.beam(x-k*.61,y,.29,x+k*.61,y+.35,.29,.033,iron)
    }
    tall.box(x,y+.33,.29,1.35,.056,.083,iron)
  }
  for(let i=-3;i<=3;i+=.39)tall.box(i,9.28,.18,.18,.22,.34,trim)
  tall.box(.13,4.99,.02,.188,.61,.091,iron)
  tall.beam(.13,5.18,.015,.13,5.18,1.64,.076,iron)
  tall.beam(.13,4.762,.057,.13,5.18,.567,.052,iron)
  for(const k of sides)tall.cyl(.13,5.098,1.12+k*.381,.019,.019,.206,iron,6)
  for(const k of sides)tall.sign('JERICHO HOUSE',.13,4.65,1.12,1.08,.77,wood[0],trim,k*pi/2)
}
export function jerichoWalton(s){
  juxon(s)
  // Great Clarendon corner, tall brick pair and narrow lower shops.
  frontage(s,36,53.1,58.38,10.39,9.56,1.84,white,1,8.77,-1)
  frontage(s,37,42.55,53.1,10.48,9.82,2.27,clay,2,8.49)
  frontage(s,39,33.33,42.55,11.02,8.12,1.94,stock,2,7.33)
  cooperative(range(s,33.33,10.13,23.41,10.13))
  frontage(s,43,17.39,23.41,10.57,8.36,2.23,clay,1)
  // City Council, Jericho Study (2010), pp.48–49. The polychromatic
  // pair precedes a stone front at 46. Railings open at the doors.
  const brick=frontage(s,44,7.88,17.39,11.81,8.12,2.35,clay,2,8.21)
  brick.course({y:3.293,z:.023,height:.126,depth:.128,material:trim})
  // Both doors are at the right of the parlour sash. Stop the
  // rail short on that side, including the second plot.
  for(const k of sides){
    const p=face(brick,k*9.51/4-.883,0),rail=retain(p,'walton-rail')
    p.box(0,.03,1.19,2.962,.73,.24,stock)
    p.obstacle(0,1.19,2.962,.24)
    rail.box(0,1.12,1.19,2.962,.06,.06,iron)
    for(let i=-7;i<=7;i++)rail.box(i*.2,.77,1.19,.043,.89,.049,iron)
  }
  const stone=frontage(s,46,3.1,7.88,10.94,8.18,2.14,pale,1)
  for(const y of [.73,3.31,5.88,7.79])stone.course({y,z:.044,height:.133,depth:.129,material:trim})
  frontage(s,47,-9.28,3.1,10.97,8.36,1.81,pale,2,9.74,1)
  cottages(s,'clarendon',58.38,44.14,58.38,19.16,5,7.15,6.23,stock)
  cottages(s,'cardigan-south',-9.27,20.71,-9.27,44.14,5,7.09,5.61,red)
  cottages(s,'east-bottom',-2.18,44.14,26,43.27,6,6.15,5.43,stock)
  cottages(s,'east-top',26,43.27,51.22,43.01,5,6.18,5.17,clay)
  wing(s,'coop',25.08,35.3,25.08,21,4.14,5.12,red)
  wing(s,'south-yard',15.56,31.47,4.98,31.47,4.04,3.24,stock)
  wing(s,'clarendon-yard',47.49,27.22,31.78,27.22,5.13,3.85,red)
  // Abut the workshop walls rather than dividing the interiors.
  for(const x of [3.1,17.39,30.2])wall(s,x,19.58,x,36.87)
  for(const [x,z,d] of [[8.3,31.47,4.04],[38.6,27.22,5.13],[45.1,27.22,5.13]]){
    wall(s,x,19.58,x,z)
    wall(s,x,z+d,x,36.87)
  }
  // King and Jericho Street returns and the enclosed service court.
  frontage(s,49,-31.67,-20.26,10.41,8.25,2.21,white,2,9.41,-1)
  frontage(s,51,-37.76,-31.67,10.45,9.3,2.2,stock,1)
  frontage(s,52,-50.72,-37.76,10.67,6.16,1.95,red,2,8.32)
  frontage(s,54,-56.35,-50.72,10.42,6.31,1.88,clay,1,8.15)
  frontage(s,55,-62.42,-56.35,10.33,8.31,2.25,white,1,9.7,1)
  cottages(s,'cardigan-north',-20.26,44.92,-20.26,19.82,5,8.12,5.79,red)
  cottages(s,'jericho-south',-62.42,20.03,-62.42,45.36,5,7.39,5.72,stock)
  wing(s,'shop-yard',-37.13,19.6,-37.13,44.56,4.87,4.73,clay)
  wing(s,'bakery-store',-46.5,45.03,-37.14,45.03,6.65,4.16,red)
  wing(s,'beer-store',-55,45.03,-46.5,45.03,6.32,3.41,stock)
  wall(s,-55,32.29,-42.03,32.29)
  wall(s,-50.7,18.92,-50.7,32.29)
  // Jericho House on the northern corner of Jericho Street. The
  // adjoining plot retains its rear yard in place of the later cinema.
  publicHouse(s)
  wing(s,'jericho-north',-69.67,44.22,-69.67,20.76,6.87,6.08,red)
  frontage(s,58,-98.37,-86.95,10.58,6.04,2.33,stock,1,8.63)
  frontage(s,59,-109.71,-98.37,10.89,8.66,2.54,red,2,10.07,1)
  // Carry the party line of the first cottage through the store,
  // which runs with the inn rather than the angle of Cranham Street.
  const turn=jerichoPoint(296.73,-110.52),[x,z]=turn
  const corner=range(s,-109.71,20.96,c*(x+220)-r*(z+540),r*(x+220)+c*(z+540))
  serviceRow(corner,'cranham-corner',1,7.04,4.87,clay,true,jerichoPoint(300.35,-83.79))
  wing(s,'sweeps',-95.61,19.21,-95.61,25.45,4.51,3.14,stock)
  wall(s,-86.96,10.58,-82.17,10.58)
  wall(s,-86.96,19.21,-86.96,26.7)
  wall(s,-83.29,26.7,-83.29,44.22)
  wall(s,-83.29,44.22,-76.52,44.22)
  // Across the back lane, leave the alley mouths on King open.
  cottages(s,'king-bottom',58.64,50.22,28.45,50.81,6,6.15,5.42,red)
  cottages(s,'king-middle',28.45,50.81,-9.43,51.4,8,6.04,5.8,stock)
  cottages(s,'king-upper',-18.31,51.59,-29.92,51.74,2,5.38,5.78,clay)
  cottages(s,'king-yard',-34.64,51.82,-45.27,52.07,2,5.34,5.34,red)
  cottages(s,'king-north',-50.27,52.15,-54.38,52.2,1,5.19,5.51,stock)
  kingStore(range(s,-54.38,52.2,-62.28,52.31))
}

// Jericho Study, pp.49–50. 61–65 predate the health centre. Restore
// its narrow lots and yard ranges without the shared flat roof. Earth
// 225° over Juxon, EA ridges about 11m on both sides, falling to 9m
// at the white return of No.73. The fronts by Cranham are inferred.
function juxon(s){
  const xy=(u,v)=>{
    const [x,z]=jerichoPoint(u,v)
    return [c*(x+220)-r*(z+540),r*(x+220)+c*(z+540)]
  }
  const segment=(u,v,U,V)=>[...xy(u,v),...xy(U,V)]
  const line=(...ends)=>range(s,...segment(...ends))
  const cranham=waltonFront(line(309.18,-120.26,306,-146.48),61,5,10.24,6.72,3.38,red,-1)
  for(let j=0;j<5;j++){
    const x=cranham.w*((j+.5)/5-.5)
    dormer(cranham,x,6.72,2.43,j===0||j===4)
  }
  cottages(s,'cranham-north',...segment(270,-117.18,298.86,-120.04),6,7.18,5.76,clay)
  cottages(s,'cranham-south',...segment(296.73,-110.52,270,-106.9),6,7.18,5.48,stock)
  for(let i=0;i<6;i++){
    const x=270+i*4.44
    wall(s,...segment(x,-99.78-i*.604,x+1.06,-87.55))
  }
  wing(s,'cranham-yard',...segment(271,-90.28,277.92,-90.28),4.08,3.17,red)
  wall(s,...segment(270,-87.55,296.7,-87.55))
  const middle=waltonFront(line(305.98,-146.48,304.98,-159.84),66,2,10.74,7.25,3.08,stock)
  for(const k of sides)dormer(middle,k*3.29,7.25,2.5,false)
  const south=waltonFront(line(303.45,-159.84,300.48,-190.13),68,5,10.6,6.74,4.11,stock,1)
  for(let j=-2;j<=2;j++)dormer(south,j*south.w/5,6.74,2.65,j===-2)
  cottages(s,'juxon',...segment(289.83,-189.08,270.11,-189.05),4,7.44,5.81,red)
  // Stop on the back of the school cross range.
  wing(s,'juxon-yard',...segment(272.24,-181.62,272.24,-176.4),4.59,3.21,stock)
  wing(s,'juxon-store',...segment(285.09,-173.65,285.09,-180.86),5.14,4.21,clay)
  // No.73 and the red brick gabled shops leading to St Sepulchre's.
  const corner=waltonFront(line(300.07,-200.51,299.38,-210.76),73,1,10.89,8.15,1.39,white,-1)
  corner.box(0,6.04,.15,10.3,.18,.28,trim)
  const north=waltonFront(line(299.38,-210.76,299.15,-237.83),74,5,11.27,6.83,4.21,clay)
  for(let j=-2;j<=2;j++)dormer(north,j*north.w/5,6.83,2.61,Math.abs(j)===2)
  for(const y of [3.49,5.82])north.course({y,z:.02,height:.12,depth:.073,material:stock})
  wing(s,'cemetery-corner',...segment(277.16,-201.17,287.72,-201.17),4.78,3.65,red)
  for(const [v,V] of [[-212,-218],[-223,-228],[-232,-237]])
    wing(s,'cemetery-range'+v,...segment(280.12,v,287.95,v),v-V,3.69,clay)
  for(const v of [-206,-211,-218,-223,-228,-233,-238])wall(s,...segment(270,v,287.45,v))
  for(const v of [-128,-134,-139,-144,-150,-156,-161,-168,-173])
    wall(s,...segment(270.5,v,295-(v<-160?5:0),v))
}
function dormer(f,x,h,w,large){
  // The large cross-wings spring from the face. Set the small
  // dormers well into the slope, with a separate slate cheek.
  const width=large?w*1.89:w,rise=large?2.14:1.44,z=large?.18:-.64
  const spring=h+(large?0:.282),eaves=spring+1.393,depth=3.56,base=h-.24
  const wall=material('brick',stock),cover=material('slate',slate)
  const g=crossGable(f,'dormer-'+x.toFixed(2),{x,width,base,eaves,rise,depth,wall,cover,z})
  g.box(0,(base+eaves)/2,-depth/2-.08,width,eaves-base,depth-.16,large?wall:cover)
  g.opening({id:'attic',x:0,y:spring+1.031,width:large?2.09:1.36,height:large?1.63:1.31,
    kind:'sash',lights:2,rows:2})
}
