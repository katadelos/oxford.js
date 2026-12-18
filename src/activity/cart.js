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
  const stall=site(0,0,425,298.9,-.22)
  stall.block(0,0,2.46,1.96)
  stall.block(2.91,0,3.4,1.22)
  tradeCart(stall)
}

export const cabTypes={
  hansom:{seat:[0,1.94,-.27],name:'Hansom'},
  victoria:{seat:[-.12,1.97,-.32],name:'Victoria'},
  brougham:{seat:[-.12,1.92,-.32],name:'Brougham'}
}

// Local +x points towards the horse. The parked fruit cart and the
// travelling delivery carts share the same harness, wheels and driver.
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
  ball(2.87,1.25,0,.94,.42,.37,coat)
  ball(2.31,1.26,0,.43,.46,.37,coat)
  ball(3.39,1.27,0,.39,.49,.37,coat)
  for(const d of [-1,1]){
    const z=d*.215
    for(const hind of [true,false]){
      const x=hind?2.29:3.45, knee=x+(hind?-.19:.04), foot=x+d*(hind?.13:-.14)
      const leg=2+(hind?0:2)+(d>0?4:0)
      joint(leg)
      ball(x,1.06,z,.21,.36,.158,coat)
      bar(x,.98,z,knee,.58,z,.166,coat)
      ball(knee,.58,z,.102,.11,.092,shade)
      joint(leg+1)
      bar(knee,.59,z,foot,.18,z,.092,shade)
      ball(foot,.194,z,.078,.1,.082,shade)
      ball(foot+.036,.082,z,.126,.081,.099,iron)
    }
    joint(0)
    bar(3.27,1.66,0,3.47,1.32,d*.38,.127,leather)
    bar(3.47,1.32,d*.38,3.57,.94,0,.105,leather)
    ball(3.47,1.29,d*.438,.063,.063,.032,brass)
  }
  for(let i=0;i<8;i++) {
    const t=i/7
    ball(3.42+.49*t,1.47+.53*t,0,.322-.116*t,.316-.112*t,.28-.124*t,coat)
    ball(3.24+.52*t,1.68+.477*t,0,.13,.11,.132,leather)
  }
  const tail=passenger&&!hansom?1.956:1.8
  bar(2.01,1.51,0,tail,.99,0,.126,leather)
  ball(tail+.01,.77,0,.105,.42,.133,leather)
  joint(10)
  ball(4,2,0,.266,.256,.19,coat)
  ball(4.17,1.83,0,.22,.191,.157,coat)
  ball(4.31,1.72,0,.153,.122,.145,shade)
  for(const d of [-1,1]){
    bar(3.94,2.11,d*.09,3.87,2.36,d*.146,.072,shade)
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
  driver(s,dx,dy,dz,passenger,hansom)
}

function driver(s,x,y,z,passenger,hansom){
  const iron='#202025',leather='#39251d'
  const wool=passenger?'#293242':'#3d4143',skin='#b98363'
  const ball=(a,b,c,...args)=>s.ball(x+a,y+b,z+c,...args)
  const bar=(a,b,c,A,B,C,...args)=>s.beam(x+a,y+b,z+c,x+A,y+B,z+C,...args)
  if(passenger){
    s.cyl(x+.868,y+2.408,z,.188,.188,.036,iron,14)
    s.cyl(x+.853,y+2.513,z,.139,.139,.181,iron,14)
    s.cyl(x+.853,y+2.451,z,.142,.142,.037,'#5e4632',14)
    ball(.997,2.205,0,.022,.027,.079,'#4b3127')
    ball(.937,2.083,0,.064,.053,.119,'#e9debd')
    for(const d of [-1,1]){
      ball(.835,2.245,.125*d,.036,.052,.022,skin)
      for(const b of [1.796,1.893,1.986])ball(1.006,b,.072*d,.018,.015,.016,'#c49042')
    }
  }else{
    ball(.946,2.387,0,.174,.033,.149,iron)
    ball(.85,2.419,0,.16,.087,.149,wool)
  }
  ball(.81,1.81,0,.203,.369,.258,wool)
  ball(.86,2.267,0,.129,.173,.131,skin)
  ball(.978,2.249,0,.039,.032,.036,skin)
  const knee=hansom?1.074:1.28,foot=hansom?1.031:1.29
  for(const d of [-1,1]){
    ball(.944,2.302,.084*d,.015,.012,.014,iron)
    bar(.814,1.96,.213*d,.926,1.702,.238*d,.127,wool)
    bar(.926,1.702,.238*d,1.174,1.84,d*.1,.108,wool)
    ball(1.18,1.84,d*.1,.067,.055,.054,skin)
    bar(.84,1.604,.127*d,knee,1.538,.16*d,.163,iron)
    bar(knee,1.538,.16*d,foot,1.081,.16*d,.13,iron)
    ball(foot+.066,1.048,.16*d,.16,.074,.085,leather)
  }
}
