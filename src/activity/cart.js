import * as T from 'three'
import {seatHeight} from './people/rig.js'
import {legs,shoeJoint} from './horse.js'
import {axle,coachwork} from './coachwork.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {aldatesLine} from '../survey/southRoads.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets,holywellLine} from '../survey/eastSurvey.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {site} from '../core/site.js'
import {arcStandard} from '../districts/central/pavement.js'
import {northRoads,broadCarriageway} from '../survey/castleSurvey.js'
import {marketRoads} from '../survey/marketSurvey.js'
export function cart() {
  const iron='#242824',collar={ornament:iron}
  function lamp(x,z,arc=false,dx=0,dz=0) {
    const s=site(x,z,x,z)
    // The post stands on the flags. A building footprint here would
    // trim the entire slab back to the lamp and bend its walking line.
    s.obstacle(x,z,.38,.38)
    if(arc)return arcStandard(s,x,z,dx,dz)
    for(const [y,r,t,h] of [[.09,.21,.21,.18],[.49,.16,.12,.64],[.88,.17,.11,.14],[2,.077,.055,2.16],[3.12,.11,.11,.1],[3.23,.07,.21,.14],[3.56,.19,.28,.54],[3.86,.33,.33,.07],[4,.33,.071,.22],[4.18,.057,.057,.14]])
      // The collars carry the shaft and the lantern even in the compact scene.
      s.cyl(x,y,z,t,r,h,y===3.56?{gas:'#e4dabb'}:y===.88||y===3.12||y===3.23?collar:iron,y>3.17?4:10)
    for(const d of [-1,1]){
      s.beam(x+.19*d,3.29,z,x+.29*d,3.84,z,.03,iron)
      s.beam(x,3.29,z+.19*d,x,3.84,z+.29*d,.03,iron)
    }
    s.box(x,2.83,z,.75,.046,.046,iron)
    s.ball(x,4.27,z,.065,.085,.065,iron)
  }
  // Assign the documented 1893 scheme to the closest available posts.
  // Carfax and the High (including the Mitre), Cornmarket, Magdalen
  // Street and St Aldate's. Three more standards are in queen.js.
  const aldates=aldatesLine.slice(0,15)
  const electric=new Map([
    [marketRoads[2][0],[1,4,6,10]],
    [marketRoads[0][0],[3,7,11,14]],
    [northRoads[14][0],[3,4,7]],
    [aldates,[3,5]]
  ])
  for(const [line,width,,sections] of [marketRoads[0],marketRoads[2],marketRoads[4],marketRoads[6],northRoads[4],
    [aldates,9.2],...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6),northRoads[1],northRoads[2],northRoads[3],northRoads[13],northRoads[14],broadCarriageway,...eastStreets,...plainStreets,...gilesRoads.slice(0,5)]){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b
      const length=Math.hypot(dx,dz)
      if(length<14)continue
      if(a<1300&&b<559&&plainStreets.some(([path])=>path===line))continue
      const side=(j%2?1:-1)/length
      // Inferred kerb positions along the surveyed carriageways.
      const count=Math.ceil(length/38)
      for(let i=0;i<count;i++){
        // Stagger lamps away from the middle of each frontage, where
        // courts and schools often have their main entrance.
        // The first bay on the High starts in Carfax. Set its inferred
        // post back along the kerb, clear of the St Aldate's crossing.
        let t=(i+(line===marketRoads[2][0]&&j===1?.56:sections?.31:.5))/count
        // Keep the north kerb lamp beside the shops west of Park Passage.
        if(line===holywellLine[0]&&a===759&&i===1)t-=2.45/length
        const w=sections?(1-t)*sections[j-1].width+t*sections[j].width:width
        const k=(i%2?-side:side)*(w/2+.42)
        const arc=i===0&&electric.get(line)?.includes(j)
        lamp(a+dx*t-k*dz,b+dz*t+k*dx,arc,side*dz,-side*dx)
      }
    }
  }
  for(const p of [[1239.6,482.8],[1260.1,509.85],[1260.17,550.11],[1242.82,534.44],[1296.8,531.87]])lamp(...p)
}

// Cart coordinates run along +X. The character rig faces +Z. Each
// transform locates the character on the corresponding seat cushion.
function perch(x,top,z){
  return new T.Matrix4().makeRotationY(Math.PI/2).setPosition(x,top-seatHeight,z)
}
const carrierSeat=perch(.84,1.5255,0),boxSeat=perch(1.1,1.433,.25)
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
function hide(s,coat,rows,z=0,down=false){
  const points=[],faces=[],tints=[],n=down?10:16
  for(const [i,[x,y,r,w,offset=0]] of rows.entries()){
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,h=r*Math.cos(a)
      const tone=down?.94+.065*Math.cos(a):.84+.17*Math.cos(a)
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
    box(0,.9,0,2.36,.15,1.43,green)
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        box(0,1.04+i*.155,d*.69,2.35,.136,.055,green)
        box(1.14*d,1.04+i*.155,0,.065,.136,1.36,oak)
      }
      for(const x of [-1.04,0,1.04])box(x,1.23,d*.73,.086,.6,.06,oak)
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
  if(!passenger)box(.84,1.48,0,.49,.091,1.53,oak)
}

export function draughtHorse(s,joint,{coat,mane,shade,blaze=0}){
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
  hide(s,coat,[[3.14,1.562,.058,.125],[3.266,1.578,.146,.203],[3.419,1.59,.184,.246],
    [3.535,1.538,.302,.269],[3.636,1.608,.369,.245],[3.727,1.713,.358,.209],
    [3.825,1.877,.255,.181],[3.917,1.988,.178,.149],[4.021,2.053,.121,.112]])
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
  // Saddle pad, belly band and breeching.
  for(const d of [-1,1]){
    bar(3.11,1.66,0,3.1,1.553,d*.294,.077,leather)
    bar(3.1,1.553,d*.294,3.1,1.398,d*.376,.077,leather)
    bar(3.1,1.398,d*.376,3.1,1.09,d*.388,.077,leather)
    bar(3.1,1.09,d*.388,3.11,.923,d*.293,.077,leather)
    bar(3.11,.923,d*.293,3.11,.818,0,.077,leather)
    bar(3.1,1.604,d*.19,2.35,1.613,d*.211,.031,leather)
    bar(2.35,1.613,d*.211,2.253,1.31,d*.396,.037,leather)
    bar(3.1,1.31,d*.39,2.22,1.31,d*.391,.059,leather)
    bar(2.22,1.31,d*.391,1.89,1.28,d*.155,.063,leather)
    ball(3.1,1.33,d*.438,.046,.057,.02,brass)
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
  }
  joint(10)
  const head=[[3.982,2.208,.039,.075],[4.005,2.178,.115,.124],[4.029,2.121,.152,.154],
    [4.049,2.036,.173,.16],[4.06,1.937,.179,.15],[4.095,1.861,.162,.129],
    [4.163,1.812,.123,.103],[4.216,1.746,.101,.093],[4.241,1.706,.092,.089]]
  hide(s,coat,head,0,true)
  // Follow the facets of the nasal bridge under the brow and nose bands.
  if(blaze){
    const points=[],indices=[]
    for(const [i,width] of [0,.85,1,.56,.38,.47,.32,0].entries()){
      const [x,y,r,w]=head[i+1],half=width*blaze
      for(const z of [-half,0,half])points.push(x+r*(1-.325*Math.abs(z)/w)+.002,y,z)
      const j=i*3
      if(i)indices.push(j-3,j-2,j,j-2,j+1,j,j-2,j-1,j+1,j-1,j+2,j+1)
    }
    const stripe=new T.BufferGeometry()
    stripe.setAttribute('position',new T.Float32BufferAttribute(points,3))
    stripe.setIndex(indices)
    stripe.computeVertexNormals()
    s.surface(stripe,'#eee3cd')
  }
  hide(s,shade,[[4.226,1.764,.084,.078],[4.239,1.736,.103,.093],[4.251,1.712,.115,.105],[4.266,1.664,.13,.117],
    [4.26,1.628,.119,.102],[4.237,1.616,.089,.075]],0,true)
  hide(s,mane,[[4.019,2.208,.04,.056],[4.105,2.16,.051,.073],[4.183,2.079,.024,.029]],0,true)
  for(const d of [-1,1]){
    hide(s,coat,[[3.986,2.357,.007,.008],[3.981,2.307,.038,.027],[3.985,2.257,.05,.038],
      [3.985,2.178,.034,.032],[3.983,2.143,.035,.034]],d*.09,true)
    hide(s,mane,[[4.001,2.334,.006,.007],[4.026,2.269,.01,.021],[4.022,2.22,.004,.007]],d*.09,true)
    ball(4.096,2.059,d*.14,.055,.017,.022,coat)
    ball(4.113,2.032,d*.145,.043,.025,.018,'#211815')
    ball(4.121,2.034,d*.161,.015,.014,.009,'#0e1013')
    ball(4.127,2.04,d*.168,.005,.005,.004,'#ddd6c3')
    ball(4.334,1.693,d*.086,.046,.033,.027,shade)
    ball(4.342,1.695,d*.101,.032,.019,.015,'#191415')
    bar(4.174,1.648,d*.092,4.351,1.648,d*.083,.009,'#231b19')
    bar(3.947,2.18,d*.127,4.032,1.912,d*.158,.031,leather)
    bar(4.032,1.912,d*.158,4.203,1.679,d*.115,.025,leather)
    bar(4.044,2.099,d*.153,4.18,2.097,d*.071,.027,leather)
    bar(4.18,2.097,d*.071,4.193,2.096,0,.027,leather)
    bar(4.111,1.759,d*.086,4.254,1.802,d*.087,.024,leather)
    bar(4.254,1.802,d*.087,4.315,1.818,0,.024,leather)
    ball(4.203,1.679,d*.127,.029,.029,.012,brass)
    bar(4.203,1.679,d*.13,3.45,1.56,d*.34,.014,leather)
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
