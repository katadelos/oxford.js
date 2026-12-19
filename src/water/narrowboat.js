import * as T from 'three'

// Oxford Canal, c.1905. Oxfordshire Photographic Archive, Coal Wharf
// looking east from Worcester Street (1901), in Oxford Archaeology,
// Worcester Street Car Park (2008), fig. 21. Short cabin, pitched cloths,
// smoke from the stove and a pale line just above the water. Millner,
// Buckby, 1900 (Canal & River Trust BW192/3/1/28/11) shows the open
// stern well, panelled cabin, light painted rail and high tiller. Compare
// the later Oxford horse boat Friendship (National Historic Ships 449)
// for the trade and the Canal & River Trust's Roses and Castles account
// for painted cans and doors. No engine room, motor counter or propeller.
// A representative carrier. Lines, loads, paint and tackle are inferred.
const pitch='#24272a',tar='#302e2c',iron='#393734',cream='#e5d6ac',red='#97362b'
const gold='#d6a649',elm='#a37548',oak='#694a31',rope='#a58b61',both=[-1,1]
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const boats=new Map()

// One indexed mesh per boat. Keep the moving and moored versions in
// exactly the same local frame, including the sheer and the steering gear.
function construction(){
  const positions=[],colours=[],indices=[],colour=new T.Color()
  function face(c,a,b,d,e){
    const i=positions.length/3
    colour.set(c)
    for(const p of e?[a,b,d,e]:[a,b,d]){
      positions.push(...p)
      colours.push(colour.r,colour.g,colour.b)
    }
    indices.push(i,i+1,i+2)
    if(e)indices.push(i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,c){
    const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,u=z-d/2,v=z+d/2
    for(const x of [l,r])face(c,[x,a,u],[x,b,u],[x,b,v],[x,a,v])
    for(const y of [a,b])face(c,[l,y,u],[r,y,u],[r,y,v],[l,y,v])
    for(const z of [u,v])face(c,[l,a,z],[l,b,z],[r,b,z],[r,a,z])
  }
  function spar(a,b,r,c,R=r,n=7){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0).cross(axis).normalize()
    const v=new T.Vector3().crossVectors(u,axis)
    const ring=(o,r,t)=>{
      const x=r*Math.cos(t),z=r*Math.sin(t)
      return [o[0]+x*u.x+z*v.x,o[1]+x*u.y+z*v.y,o[2]+x*u.z+z*v.z]
    }
    let p=ring(a,r,0),q=ring(b,R,0)
    for(let i=1;i<=n;i++){
      const angle=2*Math.PI*i/n,P=ring(a,r,angle),Q=ring(b,R,angle)
      face(c,p,q,Q,P)
      face(c,a,p,P)
      face(c,b,q,Q)
      p=P;q=Q
    }
  }
  function geometry(){
    const geo=new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.computeVertexNormals()
    return geo
  }
  return {face,box,spar,geometry}
}

// Stations from the sternpost to the stem. Half-breadth at the rail,
// gunwale height and bottom half-breadth. The two swims differ in length.
const stations=[
  [-9.86,.066,.838,.034],[-9.68,.268,.793,.111],[-9.43,.499,.746,.236],
  [-9.08,.698,.692,.395],[-8.56,.851,.632,.578],[-7.84,.957,.558,.742],
  [-6.67,1,.492,.876],[-5.18,1,.451,.959],[0,1,.429,.966],
  [5.56,1,.46,.929],[7.56,.99,.52,.822],[8.34,.934,.563,.711],
  [8.95,.821,.626,.539],[9.43,.672,.69,.389],[9.82,.484,.759,.249],
  [10.1,.271,.838,.116],[10.33,.062,.938,.034]
]
function hull({face,box,spar},colour){
  for(let j=1;j<stations.length;j++){
    const [x,r,h,t]=stations[j-1],[X,R,H,T]=stations[j]
    face(tar,[x,-.85,t],[x,-.85,-t],[X,-.85,-T],[X,-.85,T])
    for(const k of both){
      const s=k*r,S=k*R
      face(tar,[x,-.85,k*t],[x,h-.221,s],[X,H-.221,S],[X,-.85,k*T])
      function band(y,z,Y,Z,c){
        face(c,[x,h+y,s+k*z],[x,h+Y,s+k*Z],[X,H+Y,S+k*Z],[X,H+y,S+k*z])
      }
      band(-.221,0,-.175,.026,pitch)
      band(-.175,.026,-.105,.026,j<=5?cream:j>=13?red:colour)
      band(-.105,.026,-.087,.032,j<=5?red:cream)
      band(-.087,.032,-.064,.05,iron)
      band(-.064,.05,0,.05,pitch)
      const inner=k*Math.max(.01,r-.099),next=k*Math.max(.01,R-.099)
      face(j<=4||j>=13?cream:elm,[x,h,s+k*.05],[X,H,S+k*.05],[X,H,next],[x,h,inner])
      if(j<=4){
        face(oak,[x,h,inner],[X,H,next],[X,.213,next],[x,.213,inner])
        face(elm,[x,.213,0],[x,.213,s],[X,.213,S],[X,.213,0])
      }else if(x>=-5.18&&X<=8.34)band(0,-.099,-.46,-.099,oak)
      else{
        face(j<=5?oak:colour,[x,h-.021,0],[x,h-.021,s],[X,H-.021,S],[X,H-.021,0])
      }
    }
  }
  for(const [x,r,h] of [stations[0],stations.at(-1)])
    face(pitch,[x,-.85,-.034],[x,-.85,.034],[x,h,r],[x,h,-r])
  box(-8.533,.414,0,.061,.408,1.52,oak)
  box(-5.216,.284,0,.127,.312,1.79,oak)
  box(8.331,.357,0,.056,.395,1.69,oak)
  // Foredeck hatch, towing stud and the rope button on the stem.
  box(8.92,.648,0,.619,.095,1.16,elm)
  box(8.92,.709,0,.696,.057,1.24,colour)
  // Flat coil of spare line on the hatch.
  for(let i=0;i<3;i++){
    const point=(j,d)=>[8.92+(.13+i*.049+d)*Math.cos(j*Math.PI/7),
      .744+i*.005,-.128+(.192+i*.062+d)*Math.sin(j*Math.PI/7)]
    for(let j=0;j<14;j++)face(j%2?rope:'#917349',point(j,0),point(j,.041),point(j+1,.041),point(j+1,0))
  }
  spar([9.66,.699,0],[9.66,1.014,0],.066,iron)
  spar([9.66,1.007,-.176],[9.66,1.007,.176],.044,iron)
  spar([10.244,.63,0],[10.244,1.05,0],.079,red,.056)
  for(let j=0;j<5;j++){
    const r=.108+.043*Math.sin(j*Math.PI/4)
    spar([10.385+j*.043,.704,0],[10.428+j*.043,.704,0],r,j%2?'#705b41':'#836d4c',r,10)
  }
  for(const k of both){
    spar([10.4,.819,0],[9.89,.781,k*.426],.018,rope)
    spar([-9.15,.674,k*.471],[-9.15,.905,k*.471],.056,iron,.067)
    spar([-9.15,.903,k*.471],[-9.15,.941,k*.471],.081,cream)
  }
  // Broad wooden rudder with the painted ram's head and a long tiller.
  face(tar,[-10.6,-.81,-.053],[-10.6,-.81,.053],[-10.54,.42,.053],[-10.54,.42,-.053])
  face(red,[-10.54,.42,-.053],[-10.54,.42,.053],[-10.36,.742,.053],[-10.36,.742,-.053])
  face(cream,[-10.36,.742,-.053],[-10.36,.742,.053],[-9.92,.921,.053],[-9.92,.921,-.053])
  for(const k of both){
    const z=k*.053
    face(tar,[-10.6,-.81,z],[-9.92,-.81,z],[-9.92,.676,z],[-10.54,.42,z])
    face(colour,[-10.54,.42,z],[-9.92,.676,z],[-9.92,.921,z],[-10.36,.742,z])
    for(const y of [.181,-.463])box(-10.216,y,z,.568,.056,.023,iron)
  }
  spar([-9.925,-.789,0],[-9.925,1.081,0],.068,iron)
  spar([-9.925,.93,0],[-10.083,1.294,0],.124,red,.117)
  spar([-10.083,1.294,0],[-9.884,1.493,0],.118,cream,.104)
  spar([-9.934,1.484,0],[-8.821,1.536,0],.064,colour,.046)
  spar([-8.821,1.536,0],[-8.614,1.548,0],.045,elm)
  for(let j=0;j<3;j++)spar([-9.934-j*.054,.95+j*.127,0],[-9.954-j*.054,.999+j*.127,0],.132,gold)
}

function cabin({face,box,spar},colour,low){
  const aft=-8.49,fore=-5.29
  // Tumblehome under a shallow cambered cabin top. The after bulkhead
  // includes the dark hatch opening flanked by painted door panels.
  const wall=(x,y,k,offset=0)=>[x,y,k*(.854-(y-.591)*.113+offset)]
  for(const k of both){
    const panel=(x,X,y,Y,c,d)=>face(c,wall(x,y,k,d),wall(X,y,k,d),wall(X,Y,k,d),wall(x,Y,k,d))
    panel(aft,fore,.413,1.733,colour,0)
    panel(aft,fore,.669,.723,red,.006)
    panel(aft,fore,.723,.752,cream,.006)
    panel(-8.321,-5.451,.816,1.552,gold,.008)
    panel(-8.281,-5.491,.856,1.512,red,.013)
    panel(-8.23,-5.54,.903,1.465,colour,.017)
    // Flower sprays in the panel, with no invented owner or fleet number.
    for(let i=-2;i<=2;i++){
      const x=-6.886+i*.351,y=1.259-.049*i*i
      for(const j of both)face('#788d4d',wall(x,y,k,.024),wall(x+j*.168,y+.112,k,.024),
        wall(x+j*.119,y-.028,k,.024))
      for(let j=0;j<8;j++){
        const p=a=>wall(x+Math.cos(a)*.129,y+Math.sin(a)*.11,k,.029)
        face(j%2?(i%2?cream:'#e26949'):(i%2?gold:red),p(j*Math.PI/4),p((j+1)*Math.PI/4),wall(x,y,k,.029))
      }
      panel(x-.027,x+.027,y-.026,y+.026,gold,.032)
    }
    box(-6.885,1.775,k*.716,3.411,.088,.046,red)
    box(-6.885,1.829,k*.716,3.411,.028,.046,cream)
    box(-8.516,1.132,k*.564,.057,1.079,.321,red)
    box(-8.547,1.154,k*.564,.021,.858,.259,gold)
    box(-8.563,1.154,k*.564,.015,.801,.213,colour)
    for(const y of [.963,1.339]){
      const z=k*.564
      face(cream,[-8.574,y+.137,z],[-8.574,y,z+.088],[-8.574,y-.137,z],[-8.574,y,z-.088])
    }
  }
  for(const x of [aft,fore]){
    face(x===aft?pitch:colour,wall(x,.425,-1),wall(x,.425,1),wall(x,1.73,1),wall(x,1.73,-1))
    for(const k of both)box(x,1.185,k*.389,.063,1.162,.055,cream)
  }
  box(fore+.024,1.278,0,.042,.494,.695,elm)
  box(fore+.052,1.278,0,.017,.416,.624,'#333437')
  for(const k of both)box(fore+.064,1.278,k*.102,.033,.434,.03,cream)
  const top=z=>1.821-.144*z*z
  for(let j=-4;j<4;j++){
    const z=j*.203,Z=z+.203
    face(cream,[aft-.08,top(z),z],[fore+.1,top(z),z],[fore+.1,top(Z),Z],[aft-.08,top(Z),Z])
    for(const x of [aft-.08,fore+.1])face(red,[x,1.693,z],[x,top(z),z],[x,top(Z),Z],[x,1.693,Z])
  }
  box(-7.924,1.847,0,1.222,.08,.838,colour)
  for(const k of both)box(-7.924,1.9,k*.364,1.248,.04,.043,gold)
  // Unship the chimney for low bridges and take in the water can.
  spar([-7.022,1.764,.441],[-7.022,1.866,.441],.132,iron,.129,10)
  if(low){
    spar([-6.972,1.933,-.366],[-6.217,1.933,-.366],.107,pitch,.096,12)
    for(const x of [-6.896,-6.324])spar([x,1.933,-.366],[x+.041,1.933,-.366],.107,gold,.107,12)
  }else{
    spar([-7.022,1.849,.441],[-7.022,2.61,.441],.104,pitch,.088,12)
    for(const y of [1.926,2.359,2.526])spar([-7.022,y,.441],[-7.022,y+.038,.441],.108,gold,.108,12)
    // Drinking can with the spout turned outboard, alongside the slide.
    spar([-7.692,1.766,-.546],[-7.692,2.114,-.546],.15,colour,.127,12)
    for(const y of [1.806,2.038])spar([-7.692,y,-.546],[-7.692,y+.041,-.546],.151,red,.144,12)
    spar([-7.692,2.107,-.546],[-7.692,2.177,-.546],.133,gold,.069)
    spar([-7.692,1.94,-.619],[-7.692,2.105,-.841],.056,colour,.034)
    for(const k of both)spar([-7.692+k*.137,2.031,-.546],[-7.692,2.259,-.546],.014,iron)
  }
}

function hold({face,box,spar},coal){
  // Three cross planks, horseboat mast and top plank. Leave the coal
  // exposed, with an extra bay of cloth over the sawn timber.
  box(1.572,.143,0,13.521,.18,1.826,oak)
  if(coal){
    const shades=['#242323','#363437','#2c2c30','#423e3e','#38393c']
    function point(i,j){
      const x=-5.164+i*.383,z=(j-3)*.298
      const crest=.71+.116*Math.sin(2.32*x)+.055*Math.cos(i*j+3*i+j)
      return [x,crest-(.376+.05*Math.sin(i+2*j))*Math.abs(z),z]
    }
    for(let i=0;i<35;i++)for(let j=0;j<6;j++){
      const n=(17*i+13*j+i*j)%5
      face(shades[n],point(i,j),point(i+1,j),point(i,j+1))
      face(shades[(n+3)%5],point(i+1,j),point(i,j+1),point(i+1,j+1))
    }
  }else{
    for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
      const l=11.63+.39*Math.sin(i*8+j)
      box(.89+.17*Math.cos(13*i+j),.285+i*.126,.241*j,l,.118,.222,[elm,'#b28958','#9f6f42'][(i+2*j+9)%3])
    }
    for(const x of [-3.59,1.09,4.89])box(x,.739,0,.062,.032,1.69,iron)
  }
  for(const x of [-4.738,.468,5.749]){
    box(x,.943,0,.187,.084,1.916,elm)
    for(const k of both)spar([x,.451,k*.937],[x,.921,k*.867],.033,iron)
  }
  box(5.749,1.086,0,.136,1.286,.135,elm)
  box(5.749,1.668,0,.153,.073,.151,iron)
  for(const x of [-4.738,.468])box(x,1.204,0,.089,.502,.089,oak)
  box(1.545,1.443,0,13.497,.074,.224,elm)
  const seams=coal?[5.856,7.037,8.31]:[.524,1.82,3.17,4.472,5.656,6.984,8.31]
  for(const k of both){
    const cloth=coal?['#494644','#57514b']:['#7c684f','#86735a']
    const edge=x=>[x,.464+Math.max(0,x-6)*.03,k*(.99-Math.max(0,x-7.44)*.065)]
    for(let j=0;j<seams.length;j++){
      const x=seams[j],X=seams[j+1]
      if(X)face(cloth[j%2],[x,1.503,0],[X,1.503,0],edge(X),edge(x))
      spar([x,1.518,0],edge(x),.019,rope)
    }
    face(cloth[0],[8.31,1.503,0],edge(8.31),[8.31,.527,0])
  }
}

// The steerer stands down in the hatches, beside the tiller. Canvas
// sleeves, dark waistcoat and cap after BW192/3/1/28/11 and the Canal &
// River Trust's Clothing – men and boys, p.27. The stance is inferred.
const crew=[]
export function boatman(group,low=false){
  const pose=Number(low)
  if(!crew[pose]){
    const {box,spar,face,geometry}=construction()
    const skin='#b47d57',shirt='#ded6c2',waistcoat='#3b3532',cap='#4a413a',trousers='#514b45'
    const x=-9.074,z=-.319,h=low?1.839:1.953
    // Elliptical cross-sections, facing up the cut. Bend at the knees
    // and lean over the tiller for a low bridge. Keep the hand fixed.
    function form(c,...rings){
      const p=([u,y,a,b],t)=>[x+u+a*Math.cos(t),y,z+b*Math.sin(t)]
      for(let i=1;i<rings.length;i++)for(let j=0;j<10;j++){
        const a=Math.PI*j/5,b=Math.PI*(j+1)/5
        face(c,p(rings[i-1],a),p(rings[i-1],b),p(rings[i],b),p(rings[i],a))
      }
    }
    const lean=low?.134:.068
    for(const k of both){
      const ankle=[x+k*.093,.322,z+k*.103],knee=[x+.056+k*.074+(low?.104:0),.721,z+k*.103]
      box(ankle[0]+.054,.263,ankle[2],.248,.104,.121,pitch)
      spar(ankle,knee,.065,trousers,.079)
      spar(knee,[x-.031,h-.766,z+k*.09],.084,trousers,.103)
      const elbow=k>0?[-9.076,1.381,-.091]:[-9.14,h-.544,-.564]
      const hand=k>0?[-8.801,1.537,-.02]:[-8.938,h-.765,-.481]
      spar([x+lean*.6,h-.309,z+k*.163],elbow,.083,shirt,.066)
      spar(elbow,hand,.068,shirt,.043)
      spar(hand,[hand[0]+.086,hand[1]-.008,hand[2]+.01],.06,skin,.05)
    }
    form(waistcoat,[-.041,h-.82,.115,.179],[-.031,h-.68,.126,.17],
      [lean*.42,h-.433,.147,.201],[lean*.62,h-.282,.119,.204],[lean,h-.225,.091,.097])
    spar([x+lean,h-.298,z],[x+lean,h-.112,z],.084,skin)
    spar([x+lean,h-.27,z],[x+lean,h-.219,z],.112,red,.096)
    form(skin,[lean,h-.176,.052,.073],[lean+.018,h-.109,.107,.091],
      [lean,h+.005,.114,.102],[lean,h+.043,.076,.071])
    box(x+lean+.121,h-.078,z,.041,.045,.035,skin)
    box(x+lean+.115,h-.112,z,.029,.023,.092,waistcoat)
    for(const k of both)box(x+lean+.106,h-.045,z+k*.043,.018,.015,.015,iron)
    form(cap,[lean,h+.008,.12,.113],[lean-.017,h+.042,.144,.126],[lean-.033,h+.087,.065,.079])
    box(x+lean-.03,h+.084,z,.124,.019,.151,cap)
    box(x+lean+.093,h+.011,z,.154,.02,.196,pitch)
    crew[pose]=geometry()
  }
  const steerer=new T.Mesh(crew[pose],paint)
  steerer.userData.level=true
  steerer.castShadow=steerer.receiveShadow=true
  group.add(steerer)
  return steerer
}

// Water at y=0, bow +x. Overall 21.20 m including the rudder and button.
// Beam 2.10 m. Draught .85 m. Air draught 2.61 m, or 2.04 m unshipped.
export function narrowboat(f,colour,load,low=false){
  const key=colour+'/'+load+'/'+low
  if(!boats.has(key)){
    const model=construction()
    hull(model,colour)
    cabin(model,colour,low)
    hold(model,load)
    boats.set(key,model.geometry())
  }
  const boat=new T.Mesh(boats.get(key),paint)
  boat.userData.level=true
  boat.castShadow=boat.receiveShadow=true
  f.add(boat)
  return boat
}

// Mooring gear belongs to the berth. The sign of bank is the side of
// the boat and the magnitude is the offset to the posts from its keel.
export function moor(f,bank,postHeight){
  const k=Math.sign(bank)
  for(const [x,y,z,X] of [[-9.15,.88,k*.471,-11.04],[9.66,.962,0,11.04]]){
    const h=postHeight??.655
    if(!postHeight)f.cyl(X,.192,bank,.083,.111,1.111,oak,9)
    const midX=(x+X)/2,midZ=(z+bank)/2,midY=(y+h)/2-.113
    f.beam(x,y,z,midX,midY,midZ,.039,rope)
    f.beam(midX,midY,midZ,X,h,bank,.039,rope)
    f.cyl(X,h,bank,.131,.131,.064,rope,9)
  }
  for(const x of [-4.98,5.437]){
    f.beam(x,.462,k*.946,x,.353,k*1.126,.037,rope)
    f.cyl(x,.221,k*1.126,.073,.082,.279,'#776044',9)
  }
}
