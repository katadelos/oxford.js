import * as T from 'three'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {face,pitch,run,shell,stack,door,sash,opening,arch,oak,trim,iron,pi,sides,slate,pane,brick} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,boundary} from './ducklington.js'
import {parcel,gravel} from '../../landscape/cover.js'

const stone='#bea98a',cream='#ebe1c9',wash='#dcd0b3',green='#284334',red='#70382c'
const tile='#827565',thatch='#978565',clay='#8a5842'

// Silhouette after Image Archive 1299, also reused at smaller scale
// for the worn tablet over the school door. The carving is conjectural.
function rampant(f,y,z,scale,colour){
  const lion=new T.Shape()
  lion.moveTo(-.22,.39)
  lion.bezierCurveTo(-.04,.43,.069,.25,.007,.114)
  lion.lineTo(.13,-.087)
  lion.bezierCurveTo(.35,.089,.096,.252,.346,.39)
  lion.lineTo(.331,.284)
  lion.bezierCurveTo(.163,.18,.423,-.007,.162,-.144)
  for(const p of [
    [.18,-.276],[.282,-.391],[.107,-.391],[.107,-.342],[.038,-.23],
    [-.041,-.338],[-.214,-.338],[-.19,-.27],[-.101,-.258],[-.074,-.151],
    [-.128,.004],[-.244,-.026],[-.389,.05],[-.38,.139],[-.318,.128],[-.256,.062],
    [-.174,.112],[-.293,.17],[-.342,.261],[-.261,.248],[-.209,.186],[-.131,.184],
    [-.173,.241],[-.298,.257],[-.313,.319],[-.226,.347],[-.22,.39]
  ])lion.lineTo(...p)
  const emblem=new T.Mesh(new T.ShapeGeometry(lion),new T.MeshLambertMaterial({color:colour,side:T.DoubleSide}))
  emblem.position.set(0,y,z)
  emblem.scale.setScalar(scale)
  f.add(emblem)
}

function voussoirs(f,x,y,w,h){
  for(let i=0;i<15;i++){
    const a=pi*(i+.5)/15
    const height=i===7?.38:.257,dx=w*Math.sin(a),dy=h*Math.cos(a)
    f.box(x+w*Math.cos(a),y+h*Math.sin(a),.117,
      Math.hypot(dx,dy)*.2,height,.108,i%2?trim:'#cbbb9c',0,-Math.atan2(dy,dx))
  }
}

// John Bartholomew's school and former market house. NHLE 1048963,
// Eynsham Image Archive 1300 (J.C. Buckler, 1826) and 1304 (restoration).
// c.1908 the side arcades were closed. Retain the lateral stone stack,
// omit the modern plaques and substitute small panes for the C20 lights.
// The EA 1 m DSM gives an 8.7 m ridge on the 10 by 5.8 m OS rectangle.
function marketHouse(){
  const f=site(0,0,-7711.57,-2762.86,.135)
  const w=9.64,d=5.77,h=5.71
  masonry(f,0,h/2-.64,0,w,h+1.28,d,stone)
  f.block(0,0,w,d)
  for(const [y,span,c] of [[h-.236,.17,stone],[h-.141,.29,trim],[h-.045,.44,oak]])
    f.box(0,y,0,w+span,.095,d+span,c)
  const a=w/2+.22,b=d/2+.22,t=a-b
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute([
    -a,h,b, a,h,b, a,h,-b, -a,h,-b, -t,8.82,0, t,8.82,0
  ],3))
  geom.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4])
  const roof=geom.toNonIndexed()
  roof.computeVertexNormals()
  const cap=new T.Mesh(roof,new T.MeshLambertMaterial({color:tile,side:T.DoubleSide}))
  cap.castShadow=cap.receiveShadow=true
  f.add(cap)
  f.box(0,8.82,0,t*2+.14,.18,.19,tile)
  for(const k of sides){
    const end=face(f,k*w/2,0,k*pi/2)
    for(const j of sides){
      f.beam(k*a,h,j*b,k*t,8.82,0,.11,tile)
      for(let i=0;i<15;i++)end.box(j*(d/2-.16),.19+.376*i,-.19,i%2?.39:.47,.368,.45,trim)
    }
    arch(end,0,1.87,.86,.82,.053,.22,trim)
    voussoirs(end,0,1.87,.86,.82)
    for(const j of sides)end.box(j*.86,.79,.049,.21,2.2,.2,trim)
    if(k>0){
      end.cyl(0,1.87,.044,.8,.8,.08,oak,26,0,pi/2)
      for(let i=-5;i<=5;i++){
        const x=i*.14,y=1.87+Math.sqrt(.77*.77-x*x)
        end.box(x,y/2-.23,.093,.134,y+.46,.087,oak)
      }
      for(const y of [.39,1.53]){
        end.box(0,y,.15,1.43,.067,.058,iron)
        for(const j of sides)end.box(j*.711,y,.165,.07,.16,.064,iron)
      }
      end.box(0,3.24,.049,.66,.597,.17,trim)
      end.box(0,3.557,.078,.74,.089,.217,stone)
      rampant(end,3.24,.141,.666,'#9d8a6e')
    }
    opening(end,0,4.62,1.08,1.54,2,2,oak)
    const flank=face(f,0,k*d/2,k>0?0:pi)
    for(const j of sides){
      arch(flank,j*2.38,1.71,1.54,1.05,.017,.176,trim)
      voussoirs(flank,j*2.38,1.71,1.54,1.05)
      for(const u of sides)flank.box(j*2.38+u*1.54,.73,.02,.18,1.97,.122,trim)
      opening(flank,j*2.38,4.52,1.36,1.67,2,2,oak)
      if(k<0)opening(flank,j*2.38,1.92,.88,.6,3,0,oak)
    }
  }
  masonry(f,0,2.85,3.04,1.15,7.98,.74,stone)
  masonry(f,0,8.29,2.85,.78,3.18,.64,stone,0,'ashlar')
  for(const y of [7.86,9.65,9.94])f.box(0,y,2.85,.99,.143,.88,trim)
  f.obstacle(0,3.09,1.17,.67)
}

// NHLE 1015170. 1908 phase: original, incomplete medieval shaft and
// iron fence (Kelly's p16445coll4/51807, Image Archive 2017 and 1233).
// Carving and strapping simplified. No war memorial or 1991 facsimile.
function marketCross(railing){
  const f=site(0,0,-7712.67,-2756.74,.135)
  f.box(0,-.16,0,2.04,1.07,2.04,stone)
  f.box(0,.47,0,1.89,.21,1.89,trim)
  f.box(0,.82,0,1.14,.55,1.14,stone)
  f.cyl(0,1.16,0,.43,.77,.25,stone,8)
  f.cyl(0,3.56,0,.124,.234,4.74,stone,8)
  f.obstacle(0,0,2.06,2.06)
  for(let i=0;i<8;i++){
    const u=Math.cos(i*pi/4),v=Math.sin(i*pi/4)
    f.beam(u*.241,1.27,v*.241,u*.138,5.89,v*.138,.072,trim)
    f.ball(u*.19,5.89,v*.19,.086,.16,.093,trim)
    if(i%2){
      // Weathered figures below the first band of the shaft.
      f.ball(u*.237,2.29,v*.237,.084,.317,.081,trim)
      f.ball(u*.244,2.637,v*.244,.068,.084,.069,trim)
      f.cyl(u*.231,2.779,v*.231,.033,.142,.168,stone,6)
      for(const h of [3.78,4.26,4.74])f.ball(u*.191,h,v*.191,.058,.082,.059,trim)
    }
  }
  for(const k of sides)f.beam(.21*k,1.02,.23,.112*k,5.85,.146,.037,iron)
  for(const y of [1.53,2.84,3.79,5.15,5.64]){
    const r=.31-(y-1.3)*.021
    f.cyl(0,y,0,r,r,.046,iron,12)
  }
  f.cyl(0,3.24,0,.272,.272,.139,trim,8)
  f.cyl(0,6,0,.326,.218,.207,stone,8)
  f.box(0,6.32,0,.401,.51,.439,stone)
  for(const k of sides){
    railing(...f.point(k*2,-1.78),...f.point(k*2,1.72),1.2)
    railing(...f.point(-2,k<0?-1.78:1.72),...f.point(2,k<0?-1.78:1.72),1.2)
  }
}

export function attic(f,x,h,c,cover=tile){
  const p=face(f,x,-.49)
  p.box(0,h+.57,-.93,1.74,1.37,1.92,c)
  pitch(face(p,0,-.92,pi/2),0,h+1.24,0,2.09,1.78,.66,cover,c)
  opening(p,0,h+.61,1.13,.89,2,1,cream)
  for(const k of sides)p.beam(k*.97,h+1.19,.142,0,h+1.97,.142,.121,cream)
}

export function shop(f,x,w,colour,label,display=false){
  const z=.143
  f.box(x,.182,.056,w,.89,z,colour)
  if(display){
    // Image Archive 2040 (1905): port, oranges and pictorial cards.
    // Shallow display behind the mullions. Goods arrangement inferred.
    const depth=f.cut?.(x,1.57,w-.24,1.82)??.03
    f.box(x,1.57,depth-.016,w-.24,1.82,.032,pane)
    for(let i=-2;i<=2;i++)f.box(x+i*(w-.24)/4,1.57,.223,.056,1.87,.069,cream)
    for(const y of [.68,1.321,2.01,2.45])f.box(x,y,.222,w-.12,.072,.071,cream)
    for(const y of [.72,1.32])f.box(x,y,.079,w-.27,.057,.277,oak)
    for(let i=0;i<11;i++){
      const u=x+(i-5)*.32
      f.box(u,1.489,.076,.254,.219,.053,cream)
      f.box(u,1.501,.112,.217,.155,.021,i%2?'#977950':'#756551')
      if(i<5){
        f.cyl(u,.958,.11,.076,.084,.359,green,8)
        f.cyl(u,1.183,.11,.034,.035,.141,green,8)
        f.box(u,.966,.186,.118,.136,.018,wash)
      }else{
        for(const k of sides)f.ball(u+k*.071,.857,.12,.079,.08,.082,'#c9822f')
        f.ball(u,.991,.121,.078,.079,.078,'#db9b4c')
      }
    }
    f.box(x+.836,.781,.185,1.92,.091,.061,'#a97849')
  }else framedSash(f.box,x,1.57,z,w-.24,1.82,pane,cream,cream,Math.ceil(w/.86),2,1,.03)
  for(const k of sides){
    f.box(x+k*(w/2-.067),1.37,.126,.173,3.08,.267,colour)
    f.box(x+k*(w/2-.067),2.57,.211,.243,.44,.311,colour)
  }
  f.box(x,2.81,z,w+.17,.54,.29,colour)
  f.box(x,3.14,z,w+.31,.151,.47,colour)
  if(label)f.sign(label,x,2.81,.298,w-.32,.386,colour,cream)
}

// The east side. OS SP4309, NHLE 1368273 and 1198738, Eynsham &
// District Almanac 1898 p.1 and Whiteout! (Image Archive 2016). Omit
// Cornerstones' later linked bays. The square board in 2016 carries
// the device in Archive 1299. Paint and inn lettering are inferred.
function lion(){
  const inn=run(-7681.15,-2762.32,-7689,-2754.69)
  const back=shell(inn,8.36,5.65,3.19,wash,tile)
  for(const u of [-3.18,0,3.18]){
    const z=inn.cut(u,4.19,1.32,1.65)
    framedSash(inn.box,u,4.19,0,1.32,1.65,pane,cream,trim,2,3,1,z)
    opening(back,u,4.2,1.13,1.32,2,1)
    opening(back,u,1.48,1.23,1.26,2,1)
  }
  for(const k of sides){
    attic(inn,k*2.66,5.65,wash)
    stack(inn,k*(inn.w/2-.62),8.61,-4.18,k<0?2:3,k<0?brick:stone)
    sash(inn,2.95+k*.72,1.57,1.27,1.74,2)
    inn.cyl(k*1.07,1.33,1.27,.084,.116,3.16,iron,12)
    for(const y of [.26,.54,2.45,2.61,2.79])inn.cyl(k*1.07,y,1.27,.154,.154,.102,iron,12)
    inn.cyl(k*1.07,2.709,1.27,.204,.122,.202,iron,12)
    inn.obstacle(k*1.07,1.27,.29,.29)
    inn.beam(k*1.07,2.44,1.27,k*.688,2.861,1.27,.057,iron)
    inn.beam(k*1.07,2.44,1.27,k*1.07,2.861,.873,.057,iron)
  }
  for(const [h,d] of [[5.363,.14],[5.45,.22],[5.588,.34]])inn.box(0,h,.049,inn.w+.13,.086,d,cream)
  door(inn,0,1.22,2.52,green)
  inn.box(0,2.96,.71,2.75,.19,1.69,trim)
  inn.box(0,3.11,.72,2.94,.133,1.82,slate)
  inn.sign('RED LION HOTEL',0,2.91,1.565,2.68,.296,red,cream)
  const bay=face(inn,-3.08,.84)
  bay.box(0,1.09,-.418,3.16,3.29,.84,cream)
  bay.box(0,.283,-.441,3.17,1.037,.95,oak)
  bay.obstacle(0,-.4,3.21,.91)
  for(const k of sides){
    framedSash(bay.box,k*.748,1.661,0,1.38,1.812,pane,cream,cream,2,2)
    const end=face(bay,k*1.58,-.42,k*pi/2)
    framedSash(end.box,0,1.661,0,.58,1.812,pane,cream,cream,1,2)
    for(const j of sides){
      bay.box(k*.748+j*.646,1.599,.066,.067,.221,.067,cream)
      bay.box(k*.748+j*.351,.419,.067,.603,.412,.055,green)
    }
  }
  bay.box(0,2.673,-.361,3.36,.128,1.039,trim)
  bay.box(0,2.84,-.34,3.39,.24,1.11,slate)
  inn.beam(-4.55,4.85,0,-4.55,4.85,2.38,.113,iron)
  inn.beam(-4.55,4.23,.04,-4.55,4.85,1.39,.091,iron)
  inn.box(-4.55,4.086,1.7,.127,1.232,1.19,cream)
  for(const k of sides){
    inn.box(-4.55,4.086,1.7+k*.596,.167,1.34,.065,red)
    inn.box(-4.55,4.086+k*.613,1.7,.168,.074,1.28,red)
    inn.box(-4.55,4.768,1.7+k*.47,.031,.183,.031,iron)
    rampant(face(inn,-4.55+k*.068,1.7,k*pi/2),4.084,0,1.19,'#863627')
  }

  const end=run(-7677.83,-2771.53,-7681.15,-2762.32)
  shell(end,6.77,5.14,2.86,'#cbbea1',tile)
  door(end,0,1.16,2.36,oak)
  for(const k of sides){
    for(const y of [1.57,3.98])opening(end,k*2.44,y,1.46,1.31,2,1)
    attic(end,k*2.24,5.14,wash)
  }
  stack(end,-1.82,7.13,-6.08,3,brick)
  boundary([[-7689,-2754.69],[-7695,-2744],[-7693,-2739],[-7689,-2734]],1.97)
  barn([-7687.5,-2739,-7671.4,-2736.9],4.9,3.1,2.1,tile)
  barn([-7670.77,-2742.01,-7670,-2749.2],4.32,2.75,1.93,tile)
  barn([-7655,-2747.5,-7643.23,-2744.6],9.15,4,2.63,slate)
  parcel([[-7693,-2740],[-7685,-2754],[-7674,-2748],[-7669,-2736]],gravel)
}

// Eynsham Record 28 (2011), p.42 and Christmas advertisement, Eynsham
// Image Archive 2040, Dec 1905. Name on the island opposite the Square,
// precise unit and paint uncertain. Archive 1298 (Jubilee, 1897, 1902
// or 1911) gives a four-sash front and paired dormers opposite the crowd.
function island(){
  const p=run(-7723.14,-2743.47,-7722.24,-2757.78)
  shell(p,6.58,5.16,2.56,stone,tile)
  for(const x of [-5.18,-1.81,1.69,5.01])sash(p,x,4.05,1.18,1.49)
  for(const k of sides)stack(p,k*6.42,7.67,-3.28,2,brick)
  shop(p,-4.4,4.38,green,'PIMM’S STORES',true)
  door(p,-1.21,1.09,2.4,green)
  opening(p,2.11,1.42,2.45,1.45,3,1)
  door(p,5.17,1,2.27)
  const gable=face(p,-p.w/2,-3.29,-pi/2)
  for(const x of [-1.59,1.59])sash(gable,x,4,1.14,1.46)
  shop(gable,0,4.18,green,null,true)
  // Scalloped shop blind under the gabled end in Archive 1298.
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.283,c=i%2?cream:'#c3b390'
    gable.box(x,2.695,.963,.282,.076,1.754,c,0,0,.345)
    gable.box(x,2.34,1.78,.284,.197,.061,c)
    gable.cyl(x,2.251,1.78,.142,.142,.057,c,12,0,pi/2)
  }
  for(const k of sides)gable.beam(k*2.24,2.03,.07,k*2.24,2.397,1.79,.059,iron)
  opening(gable,0,6,1.09,1.27,2,2)
  house([-7738.67,-2740.84,-7729.95,-2743.74],4.62,4.74,2.33,'wdw','www',clay,'l')
  house([-7739,-2771.4,-7759.38,-2774.3],6.9,5.12,2.88,'sdsswsd','ssss-ss',tile,'lcr')
  house([-7752.4,-2765.9,-7754.8,-2750.1],4.95,4.53,2.17,'wdwwdw','ww-ww',slate,'c')
  house([-7731,-2770,-7739,-2771.4],8.2,4.87,2.85,'sds','sss',tile,'l')
  barn([-7721.9,-2762.4,-7729.51,-2767.44],4.1,3.88,1.61,tile)
  boundary([[-7754.8,-2750.1],[-7752.4,-2737.24],[-7738.31,-2739.5]],1.42)

  const north=run(-7716.46,-2777.91,-7694.25,-2775.42)
  shell(north,7.61,5.67,3.43,wash,tile)
  for(const k of sides){
    for(const x of [2.35,5.81]){
      sash(north,k*x,4.29,1.39,1.65)
      sash(north,k*x,1.47,1.45,1.55)
    }
    attic(north,k*3.15,5.67,wash)
    stack(north,k*6.99,9,-4.37,3,brick)
  }
  door(north,0,1.23,2.46)
  north.box(0,2.73,.42,2.37,.184,1.1,trim)
  for(const x of [-8.93,8.91]){
    sash(north,x,4.17,1.24,1.41)
    opening(north,x,1.47,2.11,1.42,3,1)
  }
  const east=face(north,north.w/2,-3.805,pi/2)
  for(const x of [-1.85,1.85])for(const y of [1.49,4.21])sash(east,x,y,1.28,1.56)
  opening(east,0,6.75,1.28,1.2,2,1)
  const inn=house([-7751.04,-2784.43,-7739.8,-2782.5],8.76,5.47,2.73,'ssdss','ssss',tile,'lr')
  for(const x of [-2,2])attic(inn,x,5.47,stone)
  house([-7739.8,-2782.5,-7733.52,-2781.2],7.61,4.47,2.24,'wd','ww',clay,'r')
  house([-7724,-2779.2,-7720.15,-2790.4],8.36,5.09,3.21,'wsdw','s-ss',tile,'lr')
}

// Church Street, NHLE 1368244. The house against the tower with
// its shuttered lights, fanlight and little gables is in 2017 and 2016.
function churchStreet(){
  const houseByTower=run(-7710.72,-2738.47,-7724.6,-2737.02)
  shell(houseByTower,6.57,5.28,3.08,wash,tile)
  door(houseByTower,0,1.13,2.3,oak)
  const fan=new T.Shape()
  fan.absarc(0,0,.553,0,pi)
  const glass=new T.Mesh(new T.ShapeGeometry(fan),new T.MeshLambertMaterial({color:pane,side:T.DoubleSide}))
  glass.position.set(0,2.392,.253)
  houseByTower.add(glass)
  for(let j=1;j<6;j++){
    const a=j*pi/6
    houseByTower.beam(0,2.392,.266,.553*Math.cos(a),2.392+.553*Math.sin(a),.266,.028,cream)
  }
  houseByTower.box(0,2.389,.271,1.34,.109,.107,cream)
  arch(houseByTower,0,2.392,.607,.607,.251,.113,trim)
  for(const k of sides){
    opening(houseByTower,k*3.46,1.53,2.2,1.34,4,2)
    for(const j of sides){
      const x=k*3.46+j*1.54
      houseByTower.box(x,1.53,.149,.66,1.39,.079,green)
      for(const u of sides)houseByTower.box(x,1.53+u*.314,.20,.51,.512,.047,'#405949')
      for(const y of [1.019,2.051])houseByTower.box(x-j*.19,y,.231,.286,.052,.042,iron)
    }
    sash(houseByTower,k*3.46,4.04,1.24,1.49)
    attic(houseByTower,k*3.46,5.28,wash)
    stack(houseByTower,k*6.26,8.37,-3.29,2,brick)
  }
  barn([-7711.31,-2718.04,-7710.29,-2731.4],4.33,2.89,2.16,tile)
  house([-7724.6,-2737.02,-7730.12,-2735.78],4.33,4.32,2,'dw','ww',tile,'r')
  const cottages=house([-7732.26,-2735.49,-7752.45,-2729.98],5.76,4.46,3.73,'swdwdww','w-ww-w',thatch,'lr')
  for(const x of [-6.36,1.67,6.25])attic(cottages,x,4.46,stone,thatch)
  barn([-7753.72,-2723.22,-7755.97,-2714.43],4.04,3.63,2.17,clay)
  barn([-7740,-2726.93,-7738.27,-2718.54],4.59,2.74,1.93,tile)
  house([-7768.69,-2717.87,-7771.54,-2703.19],6.15,4.98,2.42,'wwdw','w-ww',slate,'rl')
  boundary([[-7765,-2714],[-7754,-2711.31],[-7743.42,-2709.97],[-7746,-2647]],1.59)
}

export function eynshamMarket(railing){
  parcel([[-7723,-2742],[-7721,-2774],[-7693,-2778],[-7684,-2782],[-7677,-2772],
    [-7689,-2754],[-7695,-2735],[-7706,-2735],[-7711,-2738],[-7723,-2737]],gravel)
  marketHouse()
  marketCross(railing)
  lion()
  island()
  churchStreet()
}
