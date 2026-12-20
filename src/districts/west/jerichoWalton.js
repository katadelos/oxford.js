import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {jerichoPoint} from './jerichoCourts.js'
import {face,pitch,stack,sash,door,opening,arch,sides,pi,trim,slate,iron,pane} from '../../architecture/range.js'

// Oxford History, Walton Street in 1861 (St Paul's district, book 2,
// and St Giles) gives 36–48 up to King, 49–55 to Jericho, 56–60 to
// Cranham. Jericho Online, “A suburb of Victorian Oxford”, and “50
// Years of Jericho”. Retain the pre-cinema plots at 58. The North
// Oxford Kinema only opened in March 1913 (Cinema Treasures 15819).
// OS Jericho 25-inch, axes rotated 51° along Walton. Earth plans and
// obliques at 222° from the NE, EA 1m DSM−DTM across the front range
// (ridges 8–12m). Replaced elevations, rear roofs, fascia colours and
// trades away from the named pubs are interpretations.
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
function building(f,w,d,h,t,col){
  if(col===white||col===pale)f.box(0,h/2-.54,-d/2,w,h+1.08,d,col)
  else masonry(f,0,h/2-.54,-d/2,w,h+1.08,d,col,0,'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,t,slate,col)
  f.box(0,h-.09,.053,w,.145,.183,iron)
}
function display(f,w,col,name){
  f.box(0,1.29,.124,w,3.26,.24,col)
  const n=name?3:Math.max(3,Math.round((w-1.59)/.74)),d=(w-1.52)/n
  f.box(-.6,.653,.317,w-1.34,.088,.297,col)
  for(let i=0;i<n;i++){
    const x=(i+.5)*d-w/2+.16
    if(name){
      const radius=d*.431
      f.cyl(x,2.03,.27,radius,radius,.092,pane,16,0,pi/2)
      f.box(x,1.35,.276,radius*2,1.39,.091,pane)
      arch(f,x,2.03,radius+.028,radius,.345,.093)
      f.box(x,1.69,.354,.071,2.01,.095,trim)
      f.box(x,2.03,.354,d,.074,.095,trim)
      f.box(x,1.27,.344,d*.788,.47,.034,'#a8a593')
    }else{
      f.box(x,1.66,.266,d-.058,1.98,.083,pane)
      f.box(x,2.28,.318,d,.052,.084,trim)
      f.box(x-d/2,1.66,.332,.056,2,.103,col)
      if(col===wood[0]||col===wood[3]){
        for(const k of sides)for(let j=0;j<2+(i%2);j++)
          f.box(x+k*.141,.795+j*.184,.341,.262,.168,.128,[trim,'#a77144','#85634a'][(j+i)%3])
      }else{
        f.box(x,1.27,.337,d,.063,.165,trim)
        for(const k of sides)for(const y of [.708,1.3]){
          const g=x+k*.133,c=i%2?'#765333':'#617366'
          f.cyl(g,y+.135,.352,.078,.092,.278,c,7)
          f.cyl(g,y+.324,.352,.034,.039,.108,c,7)
          f.box(g,y+.108,.441,.102,.099,.013,trim)
        }
      }
    }
  }
  const x=w/2-.68
  f.box(x,1.19,.256,.96,2.63,.112,'#362820')
  f.box(x,1.76,.328,.75,1.18,.068,pane)
  f.box(x,.68,.343,.74,.67,.078,col)
  for(const k of sides){
    f.box(k*(w/2-.103),1.42,.24,.178,3.25,.291,col)
    f.box(k*(w/2-.103),2.77,.27,.289,.26,.43,trim)
  }
  f.box(0,3.04,.29,w+.08,.55,.32,col)
  f.box(0,3.36,.33,w+.21,.122,.55,trim)
  if(name)f.sign(name,0,3.04,.463,w-.48,.43,col,'#ebd49a')
  else for(const y of [2.88,3.21])f.box(0,y,.46,w-.29,.026,.03,'#cfb17a')
}
function frontage(s,u,U,v,h,t,col,n,shops,depth=9.15,name=''){
  return elevation(range(s,U,v,u,v),h,t,col,n,shops,depth,name)
}
function elevation(f,h,t,col,n,shops,depth,name=''){
  const w=f.w,m=w/n
  building(f,w,depth,h,t,col)
  const back=face(f,0,-depth,pi)
  const levels=h>7.5?3:2
  for(let i=0;i<n;i++){
    const x=(i+.5)*m-w/2,k=i%2?1:-1
    const g=face(f,x,0),shop=shops.includes(i)
    const colour=wood[(i+Math.floor(w))%wood.length]
    if(shop)display(g,m-.07,colour,name)
    else{
      door(g,k*m*.276,1.04,2.39,colour)
      sash(g,-k*m*.153,1.83,1.37,1.76)
      arch(g,k*m*.276,2.49,.681,.46)
    }
    for(let j=0;j<levels;j++){
      const y=j===0?1.74:j===1?(levels===3?4.66:h-1.31):h-1.29
      sash(back,-x,y,1.08,j===2?1.12:1.46)
      if(j===0)continue
      const count=m>7.4?3:m>4.2?2:1
      for(let b=0;b<count;b++){
        const X=m*((b+.5)/count-.5),H=j===1?1.73:1.38
        sash(g,X,y,1.021,H)
        g.box(X,y+H/2+.144,.078,1.356,.182,.228,col===stock?red:trim)
      }
    }
    if(i%2===0)stack(f,x+m*.39,h+t-.23,-depth/2,3,clay)
  }
  f.box(0,h-.26,.094,w,.16,.29,trim)
  return f
}
function side(f,k,d,n,h){
  const p=face(f,k*f.w/2,-d/2,k*pi/2)
  for(let j=0;j<n;j++){
    const x=d*((j+.5)/n-.5)
    for(const y of [1.78,4.62,h-1.31])sash(p,x,y,1.04,1.44)
  }
}
function cottages(s,u,v,U,V,n,d,h,col){
  const f=range(s,u,v,U,V),m=f.w/n,t=d*.282
  building(f,f.w,d,h,t,col)
  const rear=face(f,0,-d,pi)
  for(let i=0;i<n;i++){
    const x=(i+.5)*m-f.w/2,k=i%2?-1:1
    door(f,x+k*m*.261,.92,2.13,wood[i%5])
    for(const y of [1.56,h-1.17]){
      sash(f,x-k*m*.161,y,1.067,1.391)
      sash(rear,-x,y,.93,1.23,2)
    }
    if(i%2===0)stack(f,x+m*.388,h+t-.28,-d/2,2,clay)
  }
}
function wing(s,u,v,U,V,d,h,col){
  const f=range(s,u,v,U,V)
  building(f,f.w,d,h,Math.min(1.86,d*.29),col)
  door(f,-f.w/2+1.19,1.12,2.24)
  for(let i=3.41;i<f.w-.7;i+=2.72){
    sash(f,i-f.w/2,1.72,1.19,1.52,2)
    if(h>5)sash(f,i-f.w/2,h-1.16,1.13,1.35)
  }
}
function wall(s,u,v,U,V){
  const f=range(s,u,v,U,V),p=f.site
  p.box(0,.542,0,f.w,1.984,.219,clay)
  p.box(0,1.57,0,f.w+.03,.119,.267,stock)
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
  const tall=frontage(s,-82.17,-75.82,10.13,9.63,2.1,white,1,[0],10.63,'JERICHO HOUSE')
  tall.box(0,6.21,.109,6.35,.24,.37,trim)
  for(const x of [-1.59,1.59])for(const y of [3.8,7.63]){
    for(const k of sides){
      tall.box(x+k*.61,y+.18,.29,.053,.47,.067,iron)
      tall.beam(x-k*.61,y,.29,x+k*.61,y+.35,.29,.033,iron)
    }
    tall.box(x,y+.33,.29,1.35,.056,.083,iron)
  }
  for(let i=-3;i<=3;i+=.39)tall.box(i,9.28,.18,.18,.22,.34,trim)
  tall.beam(.13,5.18,.12,.13,5.18,1.64,.076,iron)
  for(const k of sides)tall.sign('JERICHO HOUSE',.13,4.65,1.12,1.08,.77,wood[0],trim,k*pi/2)
}
export function jerichoWalton(s){
  juxon(s)
  // Great Clarendon corner, tall brick pair and narrow lower shops.
  const corner=frontage(s,53.1,58.38,10.39,9.56,1.84,white,1,[0],8.77)
  side(corner,-1,8.77,3,9.56)
  frontage(s,42.55,53.1,10.48,9.82,2.27,clay,2,[1],8.49)
  frontage(s,33.33,42.55,11.02,8.12,1.94,stock,2,[1],7.33)
  const pair=frontage(s,23.41,33.33,10.13,8.62,2.83,red,2,[0,1],10.87)
  for(const k of sides){
    const g=face(pair,k*2.44,.074)
    pitch(face(g,0,0,pi/2),2.68,8.17,0,5.36,4.82,2.46,slate,red)
    opening(g,0,8.83,1.17,1.26,2)
    for(const l of sides)g.beam(l*2.43,8.17,.25,0,10.66,.25,.2,trim)
  }
  frontage(s,17.39,23.41,10.57,8.36,2.23,clay,1,[0])
  // City Council, Jericho Study (2010), pp.48–49. The polychromatic
  // pair precedes a stone front at 46. Railings open at the doors.
  const brick=frontage(s,7.88,17.39,11.81,8.12,2.35,clay,2,[],8.21)
  for(const y of [.77,3.48,5.84,7.66])brick.box(0,y,.029,9.51,.116,.073,stock)
  for(const k of sides){
    const p=face(brick,k*3.06,0)
    p.box(0,.03,1.19,3.32,.73,.24,stock)
    p.box(0,1.12,1.19,3.32,.06,.06,iron)
    for(let i=-7;i<=7;i++)p.box(i*.219,.77,1.19,.048,.89,.058,iron)
    for(let i=0;i<9;i++)brick.box(k*4.59,.61+i*.817,.064,.28,.34,.15,stock)
  }
  const stone=frontage(s,3.1,7.88,10.94,8.18,2.14,pale,1,[])
  for(const y of [.73,3.31,5.88,7.79])stone.box(0,y,.044,4.78,.133,.129,trim)
  const king=frontage(s,-9.28,3.1,10.97,8.36,1.81,pale,2,[1],9.74)
  side(king,1,9.74,3,8.36)
  cottages(s,58.38,44.14,58.38,19.16,5,7.15,6.23,stock)
  cottages(s,-9.27,20.71,-9.27,44.14,5,7.09,5.61,red)
  cottages(s,-2.18,44.14,26,43.27,6,6.15,5.43,stock)
  cottages(s,26,43.27,51.22,43.01,5,6.18,5.17,clay)
  wing(s,25.08,35.3,25.08,21,4.14,5.12,red)
  wing(s,15.56,31.47,4.98,31.47,4.04,3.24,stock)
  wing(s,47.49,27.22,31.78,27.22,5.13,3.85,red)
  for(const x of [3.1,8.3,17.39,30.2,38.6,45.1])wall(s,x,19.58,x,36.87)
  // King and Jericho Street returns and the enclosed service court.
  const north=frontage(s,-31.67,-20.26,10.41,8.25,2.21,white,2,[0,1],9.41)
  side(north,-1,9.41,3,8.25)
  frontage(s,-37.76,-31.67,10.45,9.3,2.2,stock,1,[])
  frontage(s,-50.72,-37.76,10.67,6.16,1.95,red,2,[0],8.32)
  frontage(s,-56.35,-50.72,10.42,6.31,1.88,clay,1,[0],8.15,'PRINCE OF WALES')
  const inn=frontage(s,-62.42,-56.35,10.33,8.31,2.25,white,1,[0],9.7)
  side(inn,1,9.7,2,8.31)
  cottages(s,-20.26,44.92,-20.26,19.82,5,8.12,5.79,red)
  cottages(s,-62.42,20.03,-62.42,45.36,5,7.39,5.72,stock)
  wing(s,-37.13,19.6,-37.13,44.56,4.87,4.73,clay)
  wing(s,-46.5,45.03,-37.14,45.03,6.65,4.16,red)
  wing(s,-55,45.03,-46.5,45.03,6.32,3.41,stock)
  wall(s,-55,32.29,-42.03,32.29)
  wall(s,-50.7,18.92,-50.7,32.29)
  // Jericho House on the northern corner of Jericho Street. The
  // adjoining plot retains its rear yard in place of the later cinema.
  publicHouse(s)
  wing(s,-69.67,44.22,-69.67,20.76,6.87,6.08,red)
  frontage(s,-98.37,-86.95,10.58,6.04,2.33,stock,1,[],8.63)
  const last=frontage(s,-109.71,-98.37,10.89,8.66,2.54,red,2,[1],10.07)
  side(last,1,10.07,3,8.66)
  wing(s,-109.71,20.96,-109.71,26.99,7.04,4.87,clay)
  wing(s,-95.61,19.21,-95.61,25.45,4.51,3.14,stock)
  wall(s,-86.96,10.58,-82.17,10.58)
  wall(s,-86.96,19.21,-86.96,26.7)
  wall(s,-83.29,26.7,-83.29,44.22)
  wall(s,-83.29,44.22,-76.52,44.22)
  // Across the back lane, leave the alley mouths on King open.
  cottages(s,58.64,50.22,28.45,50.81,6,6.15,5.42,red)
  cottages(s,28.45,50.81,-9.43,51.4,8,6.04,5.8,stock)
  cottages(s,-18.31,51.59,-29.92,51.74,2,5.38,5.78,clay)
  cottages(s,-34.64,51.82,-45.27,52.07,2,5.34,5.34,red)
  cottages(s,-50.27,52.15,-62.28,52.31,3,5.19,5.51,stock)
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
  const cranham=elevation(line(309.18,-120.26,306,-146.48),6.72,3.38,red,5,[0,1,4],10.24)
  for(let j=0;j<5;j++){
    const x=cranham.w*((j+.5)/5-.5)
    dormer(cranham,x,6.72,2.43,j===0||j===4)
  }
  for(const x of [1.64,4.66])sash(face(cranham,-cranham.w/2,-6.17,-pi/2),x-2.5,4.51,1.08,1.55)
  cottages(s,...segment(270,-117.18,298.86,-120.04),6,7.18,5.76,clay)
  cottages(s,...segment(296.73,-110.52,270,-106.9),6,7.18,5.48,stock)
  for(let i=0;i<6;i++){
    const x=270+i*4.44
    wall(s,...segment(x,-99.78-i*.604,x+1.06,-87.55))
  }
  wing(s,...segment(271,-90.28,277.92,-90.28),4.08,3.17,red)
  wall(s,...segment(270,-87.55,296.7,-87.55))
  const middle=elevation(line(305.98,-146.48,304.98,-159.84),7.25,3.08,stock,2,[1],10.74)
  for(const k of sides)dormer(middle,k*3.29,7.25,2.5,false)
  const south=elevation(line(303.45,-159.84,300.48,-190.13),6.74,4.11,stock,5,[0,2,3,4],10.6)
  for(let j=-2;j<=2;j++)dormer(south,j*south.w/5,6.74,2.65,j===-2)
  const returnShop=face(south,south.w/2,-south.w*.114,pi/2)
  display(returnShop,6.23,wood[0])
  for(let j=-1;j<=1;j++)sash(returnShop,j*3+1.56,4.91,1.26,1.58)
  cottages(s,...segment(289.83,-189.08,270.11,-189.05),4,7.44,5.81,red)
  wing(s,...segment(272.24,-181.62,272.24,-175.63),4.59,3.21,stock)
  wing(s,...segment(285.09,-173.65,285.09,-180.86),5.14,4.21,clay)
  // No.73 and the red brick gabled shops leading to St Sepulchre's.
  const corner=elevation(line(300.07,-200.51,299.38,-210.76),8.15,1.39,white,1,[0],10.89)
  side(corner,-1,10.89,3,8.15)
  corner.box(0,6.04,.15,10.3,.18,.28,trim)
  const north=elevation(line(299.38,-210.76,299.15,-237.83),6.83,4.21,clay,5,[0,1,3],11.27)
  for(let j=-2;j<=2;j++)dormer(north,j*north.w/5,6.83,2.61,Math.abs(j)===2)
  for(const y of [3.49,5.82])north.box(0,y,.123,north.w,.147,.256,stock)
  wing(s,...segment(277.16,-201.17,287.72,-201.17),4.78,3.65,red)
  for(const [v,V] of [[-212,-218],[-223,-228],[-232,-237]])
    wing(s,...segment(280.12,v,287.95,v),v-V,3.69,clay)
  for(const v of [-206,-211,-218,-223,-228,-233,-238])wall(s,...segment(270,v,287.45,v))
  for(const v of [-128,-134,-139,-144,-150,-156,-161,-168,-173])
    wall(s,...segment(270.5,v,295-(v<-160?5:0),v))
}
function dormer(f,x,h,w,large){
  const p=face(f,x,large?.18:-1.21)
  const width=large?w*1.89:w,rise=large?2.14:1.44
  p.box(0,h+.49,-1.52,width,1.65,3.05,large?stock:slate)
  pitch(face(p,0,0,pi/2),1.78,h+1.31,0,3.56,width,rise,slate,stock)
  for(const k of sides)p.beam(k*width/2,h+1.32,.15,0,h+1.34+rise,.15,.159,trim)
  opening(p,0,h+1.03,large?2.09:1.45,large?1.63:1.42,2,1)
}
