import * as T from 'three'
import {axle,coachwork} from './coachwork.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {aldatesLine} from '../survey/southRoads.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets} from '../survey/eastSurvey.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {site} from '../core/site.js'
import {northRoads,broadCarriageway} from '../survey/castleSurvey.js'
import {marketRoads} from '../survey/marketSurvey.js'
export function cart() {
  const iron='#242824'
  function lamp(x,z) {
    const s=site(x,z,x,z)
    s.block(x,z,.38,.38)
    for(const [y,r,t,h] of [[.09,.21,.21,.18],[.49,.16,.12,.64],[.88,.17,.11,.14],[2,.077,.055,2.16],[3.12,.11,.11,.1],[3.23,.07,.21,.14],[3.56,.19,.28,.54],[3.86,.33,.33,.07],[4,.33,.071,.22],[4.18,.057,.057,.14]])
      s.cyl(x,y,z,t,r,h,y===3.56?{gas:'#e4dabb'}:iron,y>3.17?4:10)
    for(const d of [-1,1]){
      s.beam(x+.19*d,3.29,z,x+.29*d,3.84,z,.03,iron)
      s.beam(x,3.29,z+.19*d,x,3.84,z+.29*d,.03,iron)
    }
    s.box(x,2.83,z,.75,.046,.046,iron)
    s.ball(x,4.27,z,.065,.085,.065,iron)
  }
  for(const [line,width,,sections] of [marketRoads[0],marketRoads[2],marketRoads[4],marketRoads[6],northRoads[4],
    [aldatesLine.slice(0,15),9.2],...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6),northRoads[1],northRoads[2],northRoads[3],northRoads[13],northRoads[14],broadCarriageway,...eastStreets,...plainStreets,...gilesRoads.slice(0,5)]){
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
        const t=(i+(sections?.31:.5))/count
        const w=sections?(1-t)*sections[j-1].width+t*sections[j].width:width
        const k=(i%2?-side:side)*(w/2+.42)
        lamp(a+dx*t-k*dz,b+dz*t+k*dx)
      }
    }
  }
  for(const p of [[1239.6,482.8],[1260.1,509.85],[1260.17,550.11],[1242.82,534.44],[1296.8,531.87]])lamp(...p)
}

export const cabTypes={
  hansom:{seat:[0,1.94,-.27],name:'Hansom'},
  victoria:{seat:[-.12,1.97,-.32],name:'Victoria'},
  brougham:{seat:[-.12,1.92,-.32],name:'Brougham'}
}

// Cross-sections along the spine or down a limb. The last two dimensions
// give depth in profile and half-width across the animal.
function hide(s,coat,rows,z=0,down=false){
  const points=[],faces=[],n=12
  for(const [i,[x,y,r,w]] of rows.entries()){
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,h=r*Math.cos(a)
      points.push(x+(down?h:0),y+(down?0:h),z+w*Math.sin(a))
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
  shape.setIndex(faces)
  shape.computeVertexNormals()
  s.surface(shape,coat)
}

// Local +x points towards the horse.
export function tradeCart(s,joint=()=>{},green='#294539',coat='#693c27',loaded=true,kind){
  const iron='#242824',leather='#39251d',oak='#8a572e',brass='#c49042'
  const {box,ball,beam:bar}=s
  const passenger=!!cabTypes[kind],hansom=kind==='hansom'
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
    if(loaded)for(const x of [-.73,.04])for(const z of [-.32,.32]){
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
  const dx=hansom?-1.78:passenger?.33:0
  const dy=hansom?.58:passenger?-.07:0
  const dz=passenger&&!hansom?.25:0
  const shade='#472b21'
  hide(s,coat,[[1.93,1.32,.108,.13],[2,1.32,.256,.245],[2.17,1.34,.369,.36],
    [2.34,1.33,.39,.387],[2.57,1.296,.35,.34],[2.82,1.242,.392,.374],
    [3.06,1.226,.419,.398],[3.34,1.286,.452,.376],[3.55,1.3,.39,.32],
    [3.71,1.35,.29,.232],[3.773,1.39,.155,.131]])
  hide(s,coat,[[3.21,1.59,.112,.16],[3.35,1.595,.215,.244],[3.52,1.665,.316,.25],
    [3.66,1.79,.304,.213],[3.82,1.94,.253,.165],[3.98,2.038,.179,.135]])
  hide(s,leather,[[3.2,1.692,.035,.072],[3.41,1.846,.083,.122],
    [3.58,2.008,.112,.098],[3.78,2.148,.074,.071],[3.94,2.206,.042,.043]])
  // Saddle pad, belly band and breeching.
  for(const d of [-1,1]){
    bar(3.11,1.687,0,3.1,1.4,d*.389,.089,leather)
    bar(3.1,1.4,d*.389,3.1,1.09,d*.388,.083,leather)
    bar(3.1,1.09,d*.388,3.11,.811,0,.088,leather)
    bar(3.1,1.31,d*.39,2.22,1.31,d*.391,.059,leather)
    bar(2.22,1.31,d*.391,1.89,1.28,d*.155,.063,leather)
    ball(3.1,1.33,d*.438,.046,.057,.02,brass)
  }
  for(const d of [-1,1]){
    const z=d*.215
    for(const hind of [true,false]){
      const x=hind?2.29:3.45, knee=x+(hind?-.19:.04), foot=x+d*(hind?.13:-.14)
      const leg=2+(hind?0:2)+(d>0?4:0)
      joint(leg)
      hide(s,coat,[[x,1.34,.18,.126],[x,1.11,.213,.164],[x,.951,.168,.123],
        [(x+knee)/2,.78,.116,.079],[knee,.59,.078,.069]],z,true)
      ball(knee,.58,z,.092,.098,.078,shade)
      joint(leg+1)
      hide(s,shade,[[knee,.59,.077,.065],[(knee+foot)/2,.389,.047,.048],
        [foot,.204,.074,.066],[foot+.026,.105,.066,.071]],z,true)
      hide(s,iron,[[foot+.032,.143,.074,.071],[foot+.062,.035,.111,.094],
        [foot+.063,.012,.115,.093]],z,true)
    }
    joint(0)
    bar(3.27,1.66,0,3.47,1.32,d*.38,.127,leather)
    bar(3.47,1.32,d*.38,3.57,.94,0,.105,leather)
    ball(3.47,1.29,d*.438,.063,.063,.032,brass)
  }
  const tail=passenger&&!hansom?1.956:1.8
  joint(12)
  hide(s,leather,[[2.032,1.558,.06,.056],[1.907,1.389,.077,.058],
    [tail,1.15,.092,.079],[tail-.045,.72,.108,.125],[tail-.125,.365,.05,.082]],0,true)
  joint(10)
  hide(s,coat,[[3.973,2.244,.076,.098],[4,2.156,.181,.16],[4.04,2.02,.221,.185],
    [4.098,1.9,.204,.151],[4.235,1.805,.147,.128],[4.295,1.704,.132,.113]],0,true)
  ball(4.31,1.72,0,.153,.122,.145,shade)
  for(const d of [-1,1]){
    hide(s,shade,[[3.913,2.387,.014,.011],[3.953,2.295,.062,.048],
      [3.967,2.16,.038,.036]],d*.106,true)
    ball(4.092,2.037,d*.169,.034,.035,.031,'#15120f')
    ball(4.37,1.737,d*.119,.041,.019,.02,iron)
    bar(3.93,2.19,d*.139,4.24,1.695,d*.163,.043,leather)
    bar(4.13,1.698,d*.155,4.36,1.901,d*.094,.043,leather)
    ball(4.24,1.703,d*.169,.043,.044,.02,brass)
    bar(4.24,1.7,d*.18,3.45,1.56,d*.34,.018,leather)
    if(!passenger)bar(3.45,1.56,d*.34,1.18,1.84,d*.099,.018,leather)
  }
  joint(0)
  // Run the long reins over the roof to the hansom driver's rear perch.
  // Only the bridle follows the horse's nod.
  if(passenger)for(const d of [-1,1]){
    if(hansom){
      bar(3.45,1.56,d*.34,.88,2.39,d*.441,.018,leather)
      bar(.88,2.39,d*.441,-.602,2.423,d*.099,.018,leather)
    }else bar(3.45,1.56,d*.34,1.18+dx,1.84+dy,dz+d*.099,.018,leather)
  }
  if(!passenger)box(.84,1.48,0,.49,.091,1.53,oak)
  driver(s,dx,dy,dz,passenger,hansom,joint)
}

function driver(s,x,y,z,passenger,hansom,joint){
  const iron='#202025',leather='#39251d'
  const wool=passenger?'#293242':'#3d4143',skin='#b98363'
  const ball=(a,b,c,...args)=>s.ball(x+a,y+b,z+c,...args)
  const bar=(a,b,c,A,B,C,...args)=>s.beam(x+a,y+b,z+c,x+A,y+B,z+C,...args)
  joint(14)
  if(passenger){
    s.cyl(x+.868,y+2.408,z,.188,.188,.036,iron,14)
    s.cyl(x+.853,y+2.513,z,.139,.139,.181,iron,14)
    s.cyl(x+.853,y+2.451,z,.142,.142,.037,'#5e4632',14)
    ball(.997,2.205,0,.022,.027,.079,'#4b3127')
    for(const d of [-1,1])ball(.835,2.245,.125*d,.036,.052,.022,skin)
  }else{
    ball(.946,2.387,0,.174,.033,.149,iron)
    ball(.85,2.419,0,.16,.087,.149,wool)
  }

  ball(.86,2.267,0,.129,.173,.131,skin)
  ball(.798,2.304,0,.106,.14,.135,'#49332a')
  ball(.987,2.187,0,.027,.019,.058,'#543327')
  ball(.978,2.249,0,.039,.032,.036,skin)
  for(const d of [-1,1])ball(.944,2.302,.084*d,.015,.012,.014,iron)
  joint(13)
  ball(.81,1.81,0,.203,.369,.258,wool)
  if(passenger)ball(.937,2.083,0,.064,.053,.119,'#e9debd')
  const knee=hansom?1.074:1.28,foot=hansom?1.031:1.29
  for(const d of [-1,1]){
    joint(13)
    if(passenger)for(const b of [1.796,1.893,1.986])ball(1.006,b,.072*d,.018,.015,.016,'#c49042')
    bar(.814,1.96,.213*d,.926,1.702,.238*d,.127,wool)
    bar(.926,1.702,.238*d,1.174,1.84,d*.1,.108,wool)
    ball(1.18,1.84,d*.1,.067,.055,.054,skin)
    joint(0)
    bar(.84,1.604,.127*d,knee,1.538,.16*d,.163,iron)
    bar(knee,1.538,.16*d,foot,1.081,.16*d,.13,iron)
    ball(foot+.066,1.048,.16*d,.16,.074,.085,leather)
  }
}
