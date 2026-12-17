import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {face,pi,sides} from '../districts/central/highSouthStone.js'
import {curve,archHead,pale,honey,gold} from './schoolsFabric.js'
import {libraryLevel,galleryLevel,deck,libraryAisles} from './libraryPlan.js'
import {libraryPaint} from './libraryPaint.js'
import {libraryStairs} from './libraryStairs.js'

// c.1905. RCHME, Oxford (1939), Bodleian first-floor plan and plates
// looking east, Arts End SE and Selden End NW. See the plates reproduced
// at astonrowant.wordpress.com/the-bodleian-library/ . Old Bodleian
// Conservation Plan (2013), p.57: the central galleries went in 1876–77.
// Desk fittings, placement of loose furniture and bindings are inferred.
const right=pi/2,oak='#70432a',walnut='#58331f',dark='#392117',edge='#925a34'
const rail='#87502e',paper='#d3ba87',brass='#c79852'

function floor(f,x,z,w,d){
  f.box(x,-.19,z,w,.37,d,walnut)
  const n=Math.ceil(d/.274)
  for(let i=0;i<n;i++){
    const c=['#a77550','#af8157','#a47552','#a87954','#b08158'][(i*13)%5]
    f.box(x,-.023,z+d*((i+.5)/n-.5),w,.046,d/n-.006,c)
  }
}

// Each group of calf bindings sits just inside a real shelf. Subdivide
// the run into short lengths, varying the projection as well as the stain.
function press(f,art,w,base,h,rows){
  const n=Math.ceil(w/1.16),pitch=w/n,dy=h/rows
  f.box(0,base+h/2,-.135,w,h,.27,dark)
  for(let i=0;i<=n;i++)f.box(i*pitch-w/2,base+h/2,.059,.058,h,.25,walnut)
  for(let j=0;j<rows;j++){
    const y=base+dy*j
    f.box(0,y,.041,w,.052,.29,oak)
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5)-w/2
      art.books(f,x,y+.024,.114+.012*((j+3*i)%4),pitch-.046,dy-.044)
    }
  }
  for(const [y,d,c] of [[h,.4,walnut],[h+.083,.46,oak],[h+.137,.521,edge]])
    f.box(0,base+y,-.04,w+.085,.079,d,c)
}

function stalls(f,art){
  const m=face(f,-19.1,0)
  for(const k of sides){
    for(let i=-4;i<=4;i++){
      const x=2.6*i
      // Keep the west face of the last pair clear of the enclosed stairs.
      m.obstacle(x+(i===-4?.269:0),k*3.01,i===-4?1.34:1.88,3.34)
      for(const j of sides){
        const g=face(f,x-19.1+j*.247,k*3.01,j*right)
        press(g,art,3.32,.078,2.49,6)
        if(i===-4&&j<0)continue
        g.box(0,.88,.392,3.25,.077,.656,edge)
        g.box(0,.824,.69,3.26,.073,.101,walnut)
        for(const a of [-1.36,0,1.36]){
          g.box(a,.405,.369,.085,.811,.635,oak)
          g.beam(a,.38,.2,a,.827,.68,.108,walnut)
        }
      }
      const end=face(m,x,k*1.319,k<0?0:pi)
      end.box(0,1.31,0,.866,2.62,.101,walnut)
      for(const y of [.17,1.48,2.43,2.57])end.box(0,y,.067,.924,.096,.133,oak)
      for(const a of sides)end.box(a*.377,1.31,.068,.074,2.52,.113,oak)
      end.box(0,1.969,.068,.642,.78,.033,dark)
      end.box(0,1.969,.091,.527,.66,.03,oak)
      end.box(0,1.88,.122,.246,.152,.032,brass)
      end.box(0,1.88,.14,.191,.095,.014,paper)
      for(const a of sides)end.beam(a*.413,2.43,.108,0,2.622,.108,.061,edge)
      if(i%2===0){
        const endWall=face(f,x-19.1,4.718*k,k<0?0:pi)
        art.portrait(endWall,0,3.51,.02,.87,1.139,i+4+(k>0?1:0))
      }
    }
    for(let i=0;i<10;i++){
      const x=(i-4.5)*2.6
      // Pierced doors to the east, open stair approaches at the west.
      if(!i)continue
      if(i===9){
        const g=face(m,x,k*1.28,k<0?0:pi)
        g.obstacle(0,.02,1.85,.144)
        for(const j of sides){
          g.box(j*.456,.555,0,.91,1.11,.107,oak)
          g.box(j*.456,.569,.058,.74,.85,.049,walnut)
          g.cyl(j*.86,1.32,.096,.065,.078,2.64,walnut,8)
          g.ball(j*.86,2.74,.11,.11,.115,.11,edge)
        }
        for(let a=-8;a<=8;a++)g.box(a*.103,1.83,0,.031,1.51,.056,walnut)
        for(let a=0;a<12;a++)g.box(0,1.086+.134*a,.037,1.77,.043,.043,oak)
        g.box(0,2.63,.02,1.93,.13,.249,edge)
        continue
      }
      const g=face(m,x,k*3.39,k<0?0:pi)
      g.box(0,.476,0,.47,.087,1.86,oak)
      for(const j of sides)g.box(0,.226,j*.787,.41,.458,.077,walnut)
      g.obstacle(0,0,.42,1.85)
      if(i%3===1){
        g.box(.615,.959,.516,.358,.08,.515,walnut)
        g.box(.615,1.003,.516,.336,.024,.493,paper)
      }
    }
  }
}

// Five medieval bays with intermediate principals, and seven shorter
// bays at Arts End. The heraldic panels follow both roof slopes.
function roof(f,art,x,yaw,length,width,bays,height,rise){
  const m=face(f,x,0,yaw),w=length/bays,r=width/2
  const y=z=>height+rise*(1-Math.abs(z)/r)
  const n=yaw?3:4
  for(const k of sides){
    m.box(0,height+rise*.5+.098,k*r/2,length,.177,Math.hypot(r,rise),oak,0,0,k*Math.atan(rise/r))
    m.box(0,height-.106,k*(r-.071),length,.237,.231,edge)
    for(let j=0;j<n;j++){
      const z=k*r*j/n
      m.box(0,y(z)-.014,z,length,.135,.113,walnut)
      for(let i=0;i<4*bays;i++){
        const a=w*(i/4-bays/2),b=k*r/n
        art.shield(m,a,y(z)-.012,z,w/4,b,y(z+b)-y(z))
        m.box(a,y(z+b*.5)-.033,z+b/2,.082,.098,Math.hypot(b,rise/n),walnut,0,0,k*Math.atan(rise/r))
        if(j||k>0)m.box(a,y(z)-.106,z,.141,.059,.151,gold,pi/4)
      }
    }
  }
  for(let i=0;i<=bays*2;i++){
    const u=w*(i-bays)/2
    if(yaw&&i%2)continue
    const g=face(f,x+Math.cos(yaw)*u,-Math.sin(yaw)*u,yaw+right),thick=i%2?.132:.219
    if(!(i%2)){
      g.box(0,height-.323,0,width,.293,.248,oak)
      for(const k of sides)for(let j=0;j<4;j++)
        art.scroll(g,width*(j/4-.5),height-.432,k*.128,width/4)
    }
    const spring=height-2.19,top=height-(i%2?.168:.46)
    curve(g,0,spring,0,r-.123,top-spring,thick,walnut,.013,26)
    for(const k of sides){
      g.box(k*(r-.128),height-1.1,0,.212,2.26,thick,oak)
      g.box(k*(r-.148),spring-.068,0,.36,.225,.41,honey)
      for(const a of [.65,.846]){
        const h=spring+(top-spring)*Math.sqrt(1-a*a)
        g.box(k*a*(r-.123),(h+y(a*r))/2,0,.108,y(a*r)-h,.13,oak)
      }
      g.beam(0,y(0)-.109,0,k*r,height-.084,0,thick,oak)
    }
    g.box(0,(top+y(0))/2,0,.209,y(0)-top,.229,walnut)
  }
}

function balusters(g,x,z,w,y){
  const n=Math.round(w/.189)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    if(i%8===0||i===n){
      g.box(u,y+.54,z,.102,1.09,.11,walnut)
      g.ball(u,y+1.148,z,.092,.107,.092,edge)
    }else{
      g.cyl(u,y+.49,z,.031,.044,.93,rail,6)
      g.cyl(u,y+.37,z,.078,.039,.311,oak,6)
      g.cyl(u,y+.587,z,.036,.08,.139,rail,6)
    }
  }
  for(const h of [.094,.96])g.box(x,y+h,z,w,.086,.124,oak)
}

// Gallery above a line of wall presses. The principal faces into the room.
function gallery(f,art,x,z,yaw,n,pitch,selden){
  const g=face(f,x,z,yaw),w=n*pitch,y=galleryLevel,d=selden?1.53:1.32
  for(const h of [y-.223,y-.074])g.box(0,h,d/2,w,.16,d,walnut)
  g.box(0,y-.135,d,w,.091,.163,edge)
  // Stop the balustrade at the return onto each gallery bridge.
  const gap=selden?1.08:0
  balusters(g,Math.sign(z*yaw)*gap/2,d-.034,w-gap,y)
  for(let i=0;i<=n;i++){
    const a=(i-n*.5)*pitch
    g.cyl(a,1.507,d-.093,.066,.093,2.938,oak,9)
    g.box(a,.336,d-.093,.212,.672,.221,walnut)
    for(const h of [.103,.672,2.787])g.box(a,h,d-.093,.288,.106,.287,edge)
    if(i===n)continue
    const u=a+pitch*.5
    if(selden)curve(g,u,2.457,d-.116,pitch/2,.462,.127,oak,0)
    else if(i===1||i===n-1)art.portrait(g,u,2.84,d+.137,1.014,1.259,i+(z>0?2:0))
    g.box(u,2.911,d+.029,pitch*.59,.189,.086,oak)
  }
  for(const [base,h] of [[.088,2.657],[y+.061,2.657]]){
    const wall=face(f,x+.28*Math.sin(yaw),z+.28*Math.cos(yaw),yaw)
    press(wall,art,w,base,h,7)
  }
  g.obstacle(0,.229,w,.417)
  g.obstacle(0,d-.093,w,.105)
}

function table(g,w,d){
  g.box(0,.841,0,w,.108,d,edge)
  g.box(0,.719,0,w-.066,.18,d-.068,walnut)
  g.obstacle(0,0,w,d)
  for(const k of sides)for(const j of sides){
    const x=k*(w/2-.102),z=j*(d/2-.121)
    g.cyl(x,.359,z,.083,.058,.724,oak,7)
    g.ball(x,.524,z,.094,.097,.094,walnut)
  }
  for(const j of sides){
    g.box(.02,.921,j*d*.27,w*.68,.052,.398,walnut)
    g.box(.02,.948,j*d*.27,w*.651,.018,.373,paper)
    g.box(0,.963,j*d*.27,.016,.017,.36,dark)
  }
}

// The broad arch frames the east window from the medieval room. The
// northern respond carries Charles I, the southern one Thomas Bodley.
function artsEnd(f,art){
  floor(f,-2.335,0,5.41,26.7)
  floor(f,-5.57,0,1.06,5.14)
  roof(f,art,-2.335,right,26.71,5.46,7,6.51,.684)
  const arch=face(f,-6.1,0,-right)
  archHead(arch,2.57,3.88,1.122,7.55,1.06,walnut,.075)
  for(const g of [arch,face(arch,0,-1.06,pi)]){
    for(const [e,c] of [[0,edge],[.19,oak]]){
      curve(g,0,3.88,.109,2.57+e,1.122+e,.174,c,.075,22)
      for(const k of sides)g.box(k*(2.57+e),1.94,.109,.184,3.88,.203,c)
    }
    g.box(0,5.425,.107,5.82,.241,.403,edge)
    for(const k of sides)g.beam(0,6.04,.161,k*2.81,5.5,.161,.163,walnut)
  }
  for(const k of sides){
    const u=k*3.39
    arch.box(u,1.72,.097,1.059,3.47,.191,honey)
    arch.box(u,2.076,.216,.883,1.72,.08,dark)
    curve(arch,u,2.51,.319,.426,.42,.132,pale,.01)
    for(const a of sides)arch.cyl(u+a*.47,1.99,.305,.067,.091,1.21,pale,8)
    arch.box(u,1.46,.29,1.093,.159,.61,pale)
    const tint=k<0?'#65472b':'#c6a17a'
    arch.cyl(u,1.858,.414,.178,.284,.624,tint,9)
    arch.ball(u,2.329,.418,.16,.216,.168,tint)
    arch.cyl(u,2.107,.432,.209,.153,.077,honey,9)
    arch.ball(u,2.31,.575,.037,.053,.041,tint)
    for(const a of sides)arch.beam(u+a*.627,3.12,.31,u,3.443,.31,.137,pale)
    // Leave the aisle from each stair to the west side of the room open.
    gallery(f,art,.37,k*6.937,-right,3,2.46,false)
    gallery(f,art,-5.04,k*7.956,right,4,2.63,false)
    for(const z of [4.928,8.16])table(face(f,-2.146,k*z),.987,2.41)
  }
  const window=face(f,.247,0,-right)
  for(let i=-3;i<=3;i++){
    const x=i*.9
    window.box(x,2.51,0,.21,.267,.042,i%2?'#812e25':'#224776')
    window.box(x,2.42,.022,.148,.148,.044,gold,0,pi/4)
    window.box(x,2.699,.018,.246,.047,.071,brass)
  }
}

// The two enclosed stairs flank the west arch. Narrow end bridges
// connect the raised shelves on opposite sides of Selden End.
function seldenEnd(f,art){
  const y=galleryLevel
  floor(f,-37,0,8,27.25)
  floor(f,-32.53,0,.86,5.39)
  const arch=face(f,-32.1,0,right)
  archHead(arch,1.362,3.327,1.206,7.49,.86,oak,.15)
  for(const g of [arch,face(arch,0,-.86,pi)]){
    curve(g,0,3.327,.129,1.362,1.206,.168,edge,.15)
    g.box(0,4.789,.18,3.24,.237,.422,walnut)
    for(const k of sides)g.box(k*1.376,1.677,.089,.146,3.354,.215,oak)
  }
  const hall=face(f,-37,0)
  hall.box(0,6.42,0,8.196,.227,27.3,oak)
  for(let i=-3;i<=3;i++)hall.box(i*1.161,6.26,0,.131,.208,27.25,walnut)
  for(let j=-11;j<=11;j++)hall.box(0,6.25,j*1.19,8.12,.211,.128,walnut)
  for(const k of sides){
    gallery(f,art,-41,k*7.741,right,4,2.78,true)
    gallery(f,art,-32.96,k*8.013,-right,4,2.603,true)
    deck(-40.35,k*2.37,-39.66,k*13.29,libraryLevel+y)
    deck(-34.198,k*2.12,-33.56,k*13.29,libraryLevel+y)
    const z=k*12.859
    hall.box(0,y-.142,z,5.184,.279,1.134,oak)
    balusters(hall,0,z-k*.514,5.12,y)
    deck(-40.31,k*12.547,-33.61,k*13.229,libraryLevel+y)
    const start=-30.84,run=(33.68+start)/17
    for(let i=0;i<17;i++){
      const x=start-run*i,h=y*(i+1)/17
      f.box(x-run/2,h-.11,2.051*k,run,.222,1.247,edge)
      deck(x,1.64*k,x-run,2.476*k,libraryLevel+h)
    }
    f.box(-34.01,y-.105,k*2.05,.682,.21,1.23,oak)
    deck(-34.196,k*1.64,-33.67,k*2.5,libraryLevel+y)
    f.box(-33.999,y-.11,k*2.74,.677,.22,.453,oak)
    f.obstacle(-32.46,k*2.051,2.704,1.209,0)
    f.box(-34.27,3.661,k*2.032,.077,.934,1.36,walnut)
    f.box(-34.27,4.155,k*2.032,.14,.118,1.38,edge)
    f.box(-33.582,1.555,k*2.051,.171,3.11,1.29,walnut)
    for(const h of [.841,2.299]){
      f.box(-33.678,h,k*2.051,.081,1.314,1.134,oak)
      f.box(-33.724,h,k*2.051,.057,1.172,.971,walnut)
    }
    f.box(-33.612,3.104,k*2.051,.317,.159,1.32,edge)
    for(const a of sides)f.box(-32.213,1.572,k*(2.051+a*.627),2.742,3.144,.109,walnut)
    // Rising soffit keeps clear headroom as the gallery stair emerges.
    f.box(-31.406,3.787,2.051*k,1.237,.19,1.427,oak)
    for(const a of sides){
      f.box(-31.406,3.456,k*(2.051+a*.627),1.235,.634,.114,walnut)
      f.beam(-30.84,1.022,k*(2.051+a*.553),-33.64,4.1,k*(2.051+a*.553),.075,edge)
    }
    f.box(-30.84,3.07,2.05*k,.198,1.216,1.341,walnut)
    for(const j of sides){
      f.beam(-30.735,3.733,k*(2.051+j*.687),-30.735,4.037,2.051*k,.113,edge)
      f.box(-30.756,1.235,k*(2.051+j*.634),.147,2.531,.121,edge)
    }
    // Furniture set in the wings keeps the central crossing clear.
    for(const v of [4.97,9.415])table(face(f,-37.19,k*v),1.57,3.344)
  }
}

export function dukeHumfrey(s){
  const room=new T.Group(),f=workshop(room,true),art=libraryPaint()
  floor(f,-19.1,0,26,9.5)
  roof(f,art,-19.1,0,26,9.5,5,5.936,1.14)
  stalls(f,art)
  artsEnd(f,art)
  seldenEnd(f,art)
  libraryAisles(f.free)
  for(const k of sides)libraryStairs(placed(f,0,0,0,-libraryLevel),k)
  art.finish(f)
  f.finish()
  room.traverse(o=>{
    if(o.isMesh)o.material.defines={...o.material.defines,AUDITORIUM:1}
  })
  const lod=new T.LOD()
  lod.addLevel(room,0)
  lod.addLevel(new T.Group(),115)
  placed(s,0,0,0,libraryLevel).add(lod)
}
