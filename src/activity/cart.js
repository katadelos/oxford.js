import * as T from 'three'
import {seatHeight,driverTread} from './people/rig.js'
import {legs,shoeJoint,neckJoint} from './horse.js'
import {axle,coachwork} from './coachwork.js'

// Cart coordinates run along +X. The character rig faces +Z. Each
// transform locates the character on the corresponding seat cushion.
function perch(x,top,z){
  return new T.Matrix4().makeRotationY(Math.PI/2).setPosition(x,top-seatHeight,z)
}
const carrierSeat=perch(.878,1.5255,0),boxSeat=perch(1.1,1.433,.25)
export const cabTypes={
  hansom:{driver:perch(-1.123,2.1055,0),seat:[0,1.94,-.27],name:'Hansom'},
  victoria:{driver:boxSeat,seat:[-.12,1.97,-.32],name:'Victoria'},
  brougham:{driver:boxSeat,seat:[-.12,1.92,-.32],name:'Brougham'}
}

export function driverSeat(kind){
  return kind?cabTypes[kind].driver:carrierSeat
}

// Cross-sections along the spine or down a limb. The last two dimensions
// give depth in profile and half-width across the animal.
function hide(s,coat,rows,z=0,down=false,n=down?14:24){
  const points=[],faces=[],tints=[]
  for(const [i,[x,y,r,w,offset=0]] of rows.entries()){
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,h=r*Math.cos(a)
      const tone=(down?.93+.077*Math.cos(a):.81+.2*Math.cos(a))*(rows[i][5]??1)
      tints.push(tone,tone,tone)
      points.push(x+(down?h:0),y+(down?0:h),z+offset+w*Math.sin(a))
      if(i){
        const u=(i-1)*n+j,v=(i-1)*n+(j+1)%n
        faces.push(u,v,u+n,v,v+n,u+n)
      }
    }
  }
  const end=(rows.length-1)*n
  for(let j=1;j<n-1;j++)faces.push(0,j+1,j,end,end+j,end+j+1)
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  shape.setIndex(faces)
  shape.computeVertexNormals()
  s.surface(shape,coat)
}

// Local +x points towards the horse.
export function tradeCart(s,joint,green,kind){
  const iron='#242824',leather='#39251d',oak='#8a572e'
  const {box,ball,beam:bar}=s
  const passenger=!!kind
  if(passenger)coachwork(s,joint,kind)
  else{
    axle(s,joint,0,.73,oak)
    // Deck boards sit on two painted bearers. The bolts through each
    // upright and the corners of the tailboard take the side thrust.
    const planks=['#80532f','#91613b','#86552e','#97643b']
    for(let i=0;i<8;i++)box(0,.935,(i-3.5)*.178,2.36,.08,.173,planks[i%4])
    for(const d of [-1,1]){
      box(0,.861,d*.633,2.36,.088,.148,green)
      for(let i=0;i<3;i++){
        box(0,1.04+i*.155,d*.69,2.35,.136,.055,green)
        box(1.14*d,1.04+i*.155,0,.065,.136,1.36,oak)
        for(const x of [-1.04,0,1.04])ball(x,1.04+i*.155,d*.762,.018,.018,.009,iron)
      }
      box(0,1.434,d*.69,2.38,.035,.072,oak)
      for(const x of [-1.04,0,1.04])box(x,1.23,d*.73,.086,.6,.06,oak)
      for(const z of [-.49,.49]){
        box(d*1.179,1.099,z,.015,.288,.058,iron)
        box(d*1.182,.956,z,.052,.047,.16,iron)
      }
    }
    for(const x of [-.73,.04])for(const z of [-.32,.32]){
      s.cyl(x,1.23,z,.319,.25,.51,'#b38650',14)
      for(const y of [1.17,1.42])s.cyl(x,y,z,y===1.17?.288:.318,y===1.17?.288:.318,.026,leather,14)
      for(let i=0;i<16;i++){
        const a=i*2.4,r=.066*Math.sqrt(i)
        ball(x+r*Math.cos(a),1.55-r*.33,z+r*Math.sin(a),.066,.065,.067,z>0?'#a9462a':'#879847')
      }
    }
  }
  for(const d of [-1,1]){
    bar(.62,.84,d*.63,3.57,1.19,d*.45,.081,passenger?iron:oak)
    bar(.56,.89,d*.61,3.23,1.04,d*.41,.042,leather)
  }
  if(!passenger){
    box(.84,1.48,0,.49,.091,1.53,oak)
    // Inferred footboard beyond the headboard, braced back to the
    // bed. Its tread is one seated leg drop below the perch.
    const tread=carrierSeat.elements[13]+driverTread
    box(1.335,tread-.022,0,.306,.044,.808,oak)
    for(const d of [-1,1])bar(1.14,.923,d*.34,1.423,tread-.054,d*.34,.032,iron)
  }
}

export function draughtHorse(s,joint,{coat,mane,shade,blaze=0,dapple=false}){
  const {ball,beam:bar}=s
  const iron='#242824',leather='#39251d',brass='#c49042'
  // A high croup, shallow loin, deep ribcage and distinct withers.
  hide(s,coat,[[1.922,1.312,.064,.108],[1.953,1.322,.211,.213],[2.026,1.343,.296,.307],
    [2.143,1.359,.349,.365],[2.26,1.37,.351,.382],[2.4,1.34,.34,.36],
    [2.545,1.294,.329,.337],[2.705,1.237,.374,.361],[2.88,1.214,.403,.389],
    [3.079,1.221,.42,.397],[3.215,1.26,.421,.386],[3.351,1.301,.417,.362],
    [3.511,1.283,.383,.326],[3.641,1.272,.308,.263],[3.713,1.29,.204,.18],[3.75,1.307,.084,.087]])
  // Let the lower neck sweep forward from the breast. The crest and
  // mane narrow towards the poll, leaving daylight below the jaw.
  joint(neckJoint)
  hide(s,coat,[[3.14,1.552,.058,.125],[3.266,1.555,.146,.203],[3.419,1.576,.184,.246],
    [3.535,1.538,.302,.269],[3.636,1.608,.369,.245],[3.72,1.693,.368,.217],
    [3.754,1.75,.332,.207],[3.782,1.811,.286,.196],[3.825,1.877,.255,.181],
    [3.917,1.988,.178,.149],[4.021,2.053,.121,.112]])
  hide(s,mane,[[3.185,1.669,.009,.02],[3.314,1.731,.041,.073],[3.441,1.785,.068,.085],
    [3.572,1.897,.058,.082],[3.709,2.049,.061,.069],[3.825,2.131,.051,.054],
    [3.947,2.164,.025,.028]])
  // Locks lie over the near side of the crest, following its changing girth.
  for(const [i,[x,y,w]] of [[3.405,1.77,.24],[3.464,1.818,.253],[3.525,1.874,.258],
    [3.587,1.942,.25],[3.65,2.009,.238],[3.714,2.073,.221],[3.78,2.117,.2],
    [3.84,2.155,.18],[3.9,2.17,.155]].entries()){
    const fall=.25+.035*Math.sin(i*4)
    hide(s,mane,[[x,y,.043,.029,.034],[x-.015,y-.061,.066,.055,w*.57],
      [x-.048,y-.148,.052,.045,w*.87],[x-.092,y-fall,.009,.01,w*1.05]],0,true)
  }
  joint(0)
  // Saddle pad, belly band and breeching.
  for(const d of [-1,1]){
    bar(3.11,1.66,0,3.1,1.553,d*.294,.077,leather)
    bar(3.1,1.553,d*.294,3.1,1.398,d*.376,.077,leather)
    bar(3.1,1.398,d*.376,3.1,1.09,d*.388,.077,leather)
    bar(3.1,1.09,d*.388,3.11,.923,d*.293,.077,leather)
    bar(3.11,.923,d*.293,3.11,.818,0,.077,leather)
    // Back strap across the loin. Split the hip straps over the croup
    // and carry the breeching round the quarters below the dock.
    function strap(width,points){
      for(let i=1;i<points.length;i++){
        const [x,y,z]=points[i-1],[u,v,w]=points[i]
        bar(x,y,d*z,u,v,d*w,width,leather)
      }
    }
    strap(.032,[[3.1,1.63,.145],[2.84,1.603,.151],[2.675,1.602,.13],
      [2.5,1.641,.094],[2.279,1.725,.048],[2.106,1.708,.028],[1.945,1.554,.038],[1.917,1.492,.047]])
    strap(.037,[[2.279,1.725,.048],[2.28,1.689,.181],[2.27,1.621,.283],
      [2.257,1.536,.352],[2.238,1.426,.391],[2.22,1.31,.395]])
    strap(.06,[[3.1,1.31,.394],[2.72,1.308,.366],[2.41,1.31,.374],
      [2.22,1.31,.395],[2.116,1.298,.376],[2.01,1.285,.321],
      [1.937,1.28,.232],[1.905,1.28,.126],[1.898,1.28,0]])
    ball(3.1,1.33,d*.438,.046,.057,.02,brass)
    for(const side of [-1,1]){
      bar(3.1+.052*side,1.13,d*.424,3.1+.052*side,1.217,d*.424,.012,brass)
      bar(3.048,1.173+.043*side,d*.424,3.152,1.173+.043*side,d*.424,.012,brass)
    }
    bar(3.1,1.13,d*.431,3.1,1.206,d*.431,.009,brass)
  }
  for(const [i,{hind,z,hip:x,knee:k,ankle:a}] of legs.entries()){
    joint(2+i*2)
    // Use a full rump above the stifle, narrowing rapidly toward the
    // hock. Forelegs have a sloped scapula and a straighter cannon.
    hide(s,coat,hind?[
      [x-.035,1.552,.083,.07],[x-.048,1.446,.194,.134],[x-.052,1.283,.24,.172],
      [x-.033,1.12,.236,.176],[x+.017,.99,.195,.146],[x+.021,.905,.158,.121],
      [x-.047,.81,.142,.101],[k+.063,.707,.112,.084],[k,.61,.091,.071],[k,.534,.063,.06]
    ]:[
      [x-.084,1.54,.065,.05],[x-.041,1.41,.168,.117],[x+.016,1.25,.206,.149],
      [x+.018,1.108,.17,.135],[x-.045,.961,.146,.108],[x-.033,.843,.106,.092],
      [x-.009,.73,.074,.066],[k,.627,.066,.064],[k,.544,.069,.064]
    ],z,true)
    joint(3+i*2)
    hide(s,shade,[[k,.605,.048,.048],[k,.564,.063,.056],[k,.518,.061,.054],[k+.006,.473,.049,.047],
      [(a+k)/2,.375,.043,.043],[a-.02,.251,.046,.044],[a-.028,.2,.064,.062],
      [a-.013,.162,.055,.054],[a,.118,.051,.05]],z,true)
    joint(shoeJoint+i)
    hide(s,'#42352e',[[a,.151,.051,.05],[a+.007,.115,.065,.066],[a+.026,.055,.089,.079],
      [a+.033,.018,.098,.084]],z,true)
    hide(s,iron,[[a+.033,.023,.1,.086],[a+.034,.002,.099,.085]],z,true)
  }
  joint(0)
  for(const d of [-1,1]){
    bar(3.27,1.727,0,3.364,1.616,d*.296,.097,leather)
    bar(3.364,1.616,d*.296,3.47,1.32,d*.38,.114,leather)
    bar(3.47,1.32,d*.38,3.548,1.093,d*.303,.112,leather)
    bar(3.548,1.093,d*.303,3.57,.94,0,.095,leather)
    bar(3.393,1.612,d*.336,3.498,1.308,d*.428,.025,brass)
    bar(3.498,1.308,d*.428,3.57,1.086,d*.334,.025,brass)
    ball(3.47,1.29,d*.438,.063,.063,.032,brass)
    bar(3.364,1.616,d*.296,3.368,1.666,d*.336,.018,brass)
    s.surface(new T.TorusGeometry(.033,.006,6,16).rotateY(Math.PI/2).translate(3.368,1.699,d*.336),brass)
  }
  joint(10)
  const head=[[3.982,2.208,.039,.075],[4.005,2.178,.115,.124],[4.029,2.121,.152,.154],
    [4.049,2.036,.173,.16],[4.06,1.937,.179,.15],[4.095,1.861,.162,.129],
    [4.163,1.812,.123,.103],[4.216,1.746,.101,.093],[4.241,1.706,.092,.089]]
  // A broad masseter below each eye and a hollow behind the cheek.
  // Turn the cheek into the throat latch short of the noseband.
  hide(s,coat,head.map((row,i)=>[...row,0,
    (dapple?[.53,.58,.76,.81,.72,.61,.51,.35,.23]:[.78,.94,1,.91,1,.93,.9,.78,.65])[i]]),0,true,24)
  for(const d of [-1,1]){
    hide(s,coat,[[4.042,2.035,.074,.024,0,.75],[4.031,1.984,.12,.053,0,.85],
      [4.017,1.906,.123,.069,0,.76],[4.042,1.842,.089,.054,0,.62],
      [4.073,1.821,.038,.034,0,.45]],d*.095,true)
  }
  // Follow the facets of the nasal bridge under the brow and nose bands.
  if(blaze){
    const points=[],indices=[]
    for(const [i,width] of [0,.85,1,.56,.38,.47,.32,0].entries()){
      const [x,y,r,w]=head[i+1],half=width*blaze
      for(const z of [-half,0,half])points.push(x+r*Math.sqrt(1-(z/w)**2)+.003,y,z)
      const j=i*3
      if(i)indices.push(j-3,j-2,j,j-2,j+1,j,j-2,j-1,j+1,j-1,j+2,j+1)
    }
    const stripe=new T.BufferGeometry()
    stripe.setAttribute('position',new T.Float32BufferAttribute(points,3))
    stripe.setIndex(indices)
    stripe.computeVertexNormals()
    s.surface(stripe,'#eee3cd')
  }
  hide(s,shade,[[4.226,1.764,.084,.078],[4.239,1.736,.103,.093],[4.251,1.712,.115,.105],[4.266,1.671,.13,.117],
    [4.266,1.654,.127,.112],[4.262,1.648,.12,.11,0,.43],[4.267,1.641,.118,.108,0,.61],
    [4.26,1.628,.119,.102],[4.237,1.61,.085,.071],[4.218,1.607,.045,.033]],0,true,24)
  hide(s,mane,[[4.019,2.208,.04,.056],[4.105,2.16,.051,.073],[4.183,2.079,.024,.029]],0,true)
  for(const d of [-1,1]){
    hide(s,coat,[[3.986,2.357,.007,.008,d*.024,.54],[3.981,2.307,.038,.027,d*.013,.78],
      [3.985,2.257,.05,.038],[3.985,2.178,.034,.032],[3.983,2.143,.035,.034]],d*.09,true)
    hide(s,mane,[[4.003,2.334,.006,.007,d*.021],[4.023,2.288,.01,.02,d*.009],
      [4.026,2.25,.01,.021],[4.017,2.22,.008,.009]],d*.09,true)
    ball(4.096,2.057,d*.141,.058,.021,.025,coat)
    ball(4.113,2.032,d*.145,.039,.023,.018,'#322219')
    ball(4.121,2.034,d*.161,.016,.01,.009,'#0e1013')
    ball(4.127,2.04,d*.168,.005,.005,.004,'#ddd6c3')
    ball(4.334,1.693,d*.086,.048,.034,.03,shade)
    ball(4.348,1.694,d*.099,.031,.02,.018,'#191415')
    bar(4.174,1.648,d*.092,4.351,1.648,d*.083,.009,'#231b19')
    bar(3.947,2.18,d*.127,4.032,1.912,d*.158,.031,leather)
    bar(4.032,1.912,d*.158,4.203,1.679,d*.115,.025,leather)
    // Wrap both bands over the bridge. Each end bears on the same
    // cheek strap that carries the ring beside the corner of the mouth.
    for(const [x,y,r,w,b] of [[4.038,2.098,.163,.157,.027],[4.174,1.8,.124,.103,.024]]){
      let X=x,Y=y,Z=d*w
      for(let j=1;j<=6;j++){
        const a=Math.PI*j/12,u=x+r*Math.sin(a),v=y+.006*Math.sin(a),z=d*w*Math.cos(a)
        bar(X,Y,Z,u,v,z,b,leather)
        X=u;Y=v;Z=z
      }
    }
    bar(4.038,2.098,d*.157,3.964,2.103,d*.145,.027,leather)
    bar(4.174,1.8,d*.103,4.118,1.8,d*.14,.024,leather)
    for(const y of [1.91,1.936])bar(4.006,y,d*.174,4.051,y,d*.174,.007,brass)
    for(const x of [4.006,4.051])bar(x,1.908,d*.174,x,1.94,d*.174,.007,brass)
    s.surface(new T.TorusGeometry(.035,.006,6,20).translate(4.203,1.679,d*.127),brass)
    bar(4.203,1.679,d*.127,4.217,1.65,d*.085,.011,iron)
  }
  joint(0)
}

export function horseTail(s,joint,mane,short){
  const tail=short?1.956:1.8
  joint(12)
  hide(s,mane,[[2.039,1.553,.066,.058],[1.927,1.488,.079,.061],[1.858,1.346,.079,.069],
    [tail,1.114,.076,.082],[tail-.054,.851,.091,.099],[tail-.084,.626,.088,.107],
    [tail-.117,.392,.057,.071],[tail-.14,.313,.017,.036]],0,true)
  for(const d of [-1,1]){
    hide(s,mane,[[tail-.024,.972,.041,.029],[tail-.092,.65,.056,.046],
      [tail-.105+d*.027,.426,.048,.041],[tail-.165+d*.045,.26+d*.035,.009,.01]],d*.063,true)
  }
  joint(0)
}
