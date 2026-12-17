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
  for(const [line,width] of [marketRoads[0],marketRoads[2],marketRoads[4],marketRoads[6],marketRoads[9],
    [aldatesLine.slice(0,15),9.2],...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6),northRoads[1],northRoads[2],northRoads[3],northRoads[13],northRoads[14],broadCarriageway,...eastStreets,...plainStreets,...gilesRoads.slice(0,5)]){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b
      const length=Math.hypot(dx,dz)
      if(length<14)continue
      if(a<1300&&b<559&&plainStreets.some(([path])=>path===line))continue
      const side=(j%2?1:-1)*(width/2+.35)/length
      // Inferred kerb positions along the surveyed carriageways.
      const count=Math.ceil(length/38)
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,k=i%2?-side:side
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

// Local +x points towards the horse. The parked fruit cart and the
// travelling delivery carts share the same harness, wheels and driver.
export function tradeCart(s,joint=()=>{},green='#294539',coat='#693c27',loaded=true){
  const iron='#242824',leather='#39251d',oak='#8a572e',brass='#c49042'
  const {box,ball,beam:bar}=s
  box(0,.73,0,.17,.16,1.92,iron)
  box(0,.9,0,2.36,.15,1.43,green)
  for(const d of [-1,1]){
    const z=d*.85
    s.cyl(0,.73,z,.13,.13,.27,oak,12,0,Math.PI/2)
    s.cyl(0,.73,d*.99,.071,.071,.045,iron,10,0,Math.PI/2)
    joint(1)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,b=a+Math.PI/16
      const x=.69*Math.cos(a),y=.73+.69*Math.sin(a)
      bar(x,y,z,.69*Math.cos(b),.73+.69*Math.sin(b),z,.085,iron)
      if(i%2===0)bar(0,.73,z,x,y,z,.047,oak)
    }
    joint(0)
    for(let i=0;i<3;i++){
      box(0,1.04+i*.155,d*.69,2.35,.136,.055,green)
      box(1.14*d,1.04+i*.155,0,.065,.136,1.36,oak)
    }
    for(const x of [-1.04,0,1.04])box(x,1.23,d*.73,.086,.6,.06,oak)
    bar(.62,.84,d*.63,3.57,1.19,d*.45,.081,oak)
    bar(.56,.89,d*.61,3.23,1.04,d*.41,.042,leather)
  }
  if(loaded)for(const x of [-.73,.04])for(const z of [-.32,.32]){
    s.cyl(x,1.23,z,.319,.25,.51,'#b38650',14)
    for(const y of [1.17,1.42])s.cyl(x,y,z,y===1.17?.288:.318,y===1.17?.288:.318,.026,leather,14)
    for(let i=0;i<16;i++){
      const a=i*2.4,r=.066*Math.sqrt(i)
      ball(x+r*Math.cos(a),1.55-r*.33,z+r*Math.sin(a),.066,.065,.067,z>0?'#a9462a':'#879847')
    }
  }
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
  bar(2.01,1.51,0,1.8,.99,0,.126,leather)
  ball(1.81,.77,0,.105,.42,.133,leather)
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
    bar(3.45,1.56,d*.34,1.18,1.84,d*.099,.018,leather)
  }
  joint(0)
  const wool='#3d4143', skin='#b98363'
  box(.84,1.48,0,.49,.091,1.53,oak)
  ball(.81,1.81,0,.203,.369,.258,wool)
  ball(.86,2.267,0,.129,.173,.131,skin)
  ball(.946,2.387,0,.174,.033,.149,iron)
  ball(.85,2.419,0,.16,.087,.149,wool)
  ball(.978,2.249,0,.039,.032,.036,skin)
  for(const d of [-1,1]){
    ball(.944,2.302,.084*d,.015,.012,.014,iron)
    bar(.814,1.96,.213*d,.926,1.702,.238*d,.127,wool)
    bar(.926,1.702,.238*d,1.174,1.84,d*.1,.108,wool)
    ball(1.18,1.84,d*.1,.067,.055,.054,skin)
    bar(.84,1.604,.127*d,1.28,1.538,.16*d,.163,iron)
    bar(1.28,1.538,.16*d,1.29,1.081,.16*d,.13,iron)
    ball(1.356,1.048,.16*d,.16,.074,.085,leather)
  }
}
