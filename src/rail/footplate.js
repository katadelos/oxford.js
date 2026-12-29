import * as T from 'three'
import {metalwork} from './metalwork.js'
import {cock,gaugeGlass,instrumentPipes,regulator,valve} from './cabFittings.js'
import {placed} from '../core/placement.js'

// Copper pipes and backhead instruments after the preserved Small Prairie
// 5542, Wikimedia Commons "5542 at Bridgenorth (2).jpg" (2010). This is
// a later 4575 variant. Arrangement on the 1908 Wolverhampton batch,
// gate hardware, firehole opening and colours are interpretive.
const iron='#373433',black='#1d1b1b',steel='#afaba0',brass='#d5a14b',red='#b6341e',
  copper='#bc6839',green='#244631',wood='#68503c',pi=Math.PI

export function footplate(f){
  // Grated footboards, coal door and shovel against the bunker.
  for(let i=-7;i<=7;i++){
    f.box(i*.146,1.485,-3.165,.142,.03,1.84,i%3?wood:'#594432')
    for(const z of [-3.875,-2.74])f.cyl(i*.146,1.501,z,.01,.004,.005,steel,8)
  }
  f.box(0,2.099,-4.085,2.307,1.18,.047,green)
  f.box(0,1.889,-4.043,.692,.764,.055,iron)
  f.box(0,1.77,-4.009,.583,.478,.03,black)
  for(let i=-3;i<=3;i++)f.ball(i*.078,1.596,-3.949,.094,.121+.034*Math.cos(i*6.86),.063,iron)
  f.box(.483,1.703,-3.98,.271,.323,.054,iron)
  f.beam(.48,1.73,-3.963,.68,2.504,-3.933,.04,wood)
  f.box(.701,2.509,-3.933,.191,.039,.041,wood)
  for(const k of [-1,1]){
    f.box(k*.376,1.907,-4.005,.055,.794,.077,iron)
    f.box(k*.856,2.31,-4.005,.519,.372,.098,'#614234')
    f.box(k*.856,2.515,-3.989,.54,.04,.135,wood)
    f.box(k*.856,2.391,-3.931,.046,.121,.068,brass)
  }
  backhead(f)
  return firebox(f)
}

// A balanced steel hand, raised off the printed scale. The tip passes
// just inside the smallest strokes. Its tail clears the two dial screws.
let hand
function needle(){
  if(!hand){
    const path=new T.Shape()
    path.moveTo(0,109)
    for(const [x,y] of [[3,17],[4,7],[4,-9],[7,-19],[7,-25],[-7,-25],
      [-7,-19],[-4,-9],[-4,7],[-3,17]])path.lineTo(x,y)
    path.closePath()
    hand=new T.ExtrudeGeometry(path,{depth:1.6,bevelSegments:2,bevelThickness:.43,bevelSize:.41})
  }
  return new T.Mesh(hand,new T.MeshLambertMaterial({color:'#352a23'}))
}

// Dial markings and pressure response are illustrative. The vacuum
// falls as the brake is applied. The steam gauge lags a sustained pull.
export function gauge(f,x,y,r,limit,value,z=-2.545){
  const image=document.createElement('canvas')
  image.width=image.height=256
  const g=image.getContext('2d')
  const ivory=g.createRadialGradient(113,116,30,128,128,128)
  ivory.addColorStop(0,'#f4e7c7')
  ivory.addColorStop(.84,'#eddeb9')
  ivory.addColorStop(.96,'#c9ab80')
  ivory.addColorStop(1,'#6e593c')
  g.fillStyle=ivory
  g.fillRect(0,0,256,256)
  g.translate(128,128)
  g.fillStyle=black
  g.font='bold 17px Georgia'
  g.textAlign='center'
  g.fillText('G.W.R.',0,-31)
  g.font='13px Georgia'
  g.fillText(limit===30?'VACUUM':'LBS',0,51)
  if(limit>30){
    g.save()
    g.rotate(((value>150?165:150)/limit-.5)*pi*1.49)
    g.fillStyle='#922010'
    g.fillRect(-2,-123,5,39)
    g.restore()
  }
  for(const k of [-1,1]){
    g.beginPath()
    g.arc(39*k,2,4,0,2*pi)
    g.fill()
    g.fillStyle='#908368'
    g.fillRect(39*k-3,1,6,2)
    g.fillStyle=black
  }
  for(let i=0;i<=50;i++){
    const angle=(i/50-.5)*pi*1.49
    g.save()
    g.rotate(angle)
    g.fillRect(-1,-118,i%5?2:3,i%5?10:21)
    if(i%5===0){
      g.translate(0,-83)
      g.rotate(-angle)
      g.font='bold 15px Georgia'
      g.fillText(String(i*limit/50),0,5)
    }
    g.restore()
  }
  const map=new T.CanvasTexture(image)
  map.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.CircleGeometry(r*.92,32),new T.MeshBasicMaterial({map,color:'#c3ab88'}))
  face.position.set(x,y,z)
  face.rotation.y=pi
  const pointer=needle()
  pointer.scale.setScalar(r*.92/128)
  pointer.position.z=.0024
  face.add(pointer)
  let reading
  pointer.railGauge=(dt,pull,brake)=>{
    const vacuum=limit===30
    const target=vacuum?value-12*brake:value-8*pull
    const rate=vacuum?(target<reading?3.7:1.2):.18
    reading=reading==null?target:T.MathUtils.damp(reading,target,rate,dt)
    pointer.rotation.z=(.5-reading/limit)*pi*1.49
  }
  f.add(face)
  const m=metalwork(f)
  m.turn(x,y,z,[[r*.52,.18],[r*.52,.09],[r*.96,.084],[r,.079],[r,.032]],iron,'z',36)
  m.turn(x,y,z,[[r,.041,.64],[r*1.034,.037],[r*1.034,.027],[r*1.012,.024,.58],
    [r*1.012,.017],[r*1.035,.012],[r*1.035,.002],[r*1.017,-.004],
    [r*.93,-.007],[r*.893,-.003,.78],[r*.89,.006,.48]],brass,'z',40)
  m.turn(x,y,z,[[.008,.004],[.008,-.002],[.006,-.006],[0,-.007]],brass,'z',16)
  f.cyl(x,y-r-.028,z+.066,.018,.018,.072,brass,8)
  f.cyl(x,y-r-.017,z+.066,.023,.023,.023,brass,6)
  for(const k of [-1,1]){
    f.cyl(x+r*.966*k,y,z-.009,.005,.005,.005,steel,8,0,pi/2)
    f.box(x+r*.966*k,y,z-.012,.008,.001,.001,black,0,k*.475)
  }
  m.finish()
}

function backhead(f){
  const m=metalwork(f)
  f.box(0,2.242,-2.241,1.412,1.445,.264,black)
  f.box(0,2.23,-2.384,1.374,1.376,.028,iron)
  regulator(f,m,2.617,-2.551,[-.62,2.402,-2.622])
  gauge(f,.538,2.797,.115,200,164)
  gauge(f,.534,2.559,.083,30,21)
  gauge(f,-.503,3.033,.099,200,162)
  // The steam manifold feeds the injector pipes down either side of
  // the regulator. The gauge glass has an open protective cage.
  f.cyl(0,3.064,-2.366,.048,.048,.809,iron,16,pi/2)
  for(const k of [-1,1]){
    const x=.633*k
    for(let i=0;i<11;i++)f.cyl(x,1.643+i*.119,-2.409,.022,.022,.034,black,8,0,pi/2)
    for(const dx of [.242,.41]){
      cock(f,m,k*dx,3.064,-2.537,0,false)
      valve(f,m,k*dx,3.064,-2.588,.065)
      m.turn(k*dx,3.064,-2.366,[[.048,-.071],[.064,-.047],[.064,.032],[.048,.057]],brass,'x')
    }
    m.pipe([[k*.242,3.064,-2.455],[k*.242,2.924,-2.455],[k*.276,2.828,-2.455],
      [k*.278,2.353,-2.454],[k*.306,2.293,-2.454],[k*.364,2.241,-2.454],
      [k*.39,2.183,-2.454],[k*.39,1.486,-2.454]],.023,copper)
    for(const y of [2.89,2.32,1.73])f.cyl(k*(y<2?.39:.278),y,-2.454,.034,.034,.045,brass,6)
    for(const y of [1.817,2.05]){
      cock(f,m,k*.531,y,-2.565,k*.41,y>2)
      if(y<2)valve(f,m,k*.531,y,-2.619,.078,iron)
    }
    m.pipe([[k*.535,1.49,-2.479],[k*.535,2.274,-2.479],[k*.513,2.335,-2.479],
      [k*.411,2.407,-2.479],[k*.395,2.451,-2.479]],.019,copper)
    gaugeGlass(f,m,k*.385,2.562,-2.576,.316,k)
    instrumentPipes(f,m,k,k<0?-.503:.534,k<0?2.927:2.481,-2.479,2.349)
    m.pipe([[k*.496,2.963,-2.331],[k*.515,3.138,-2.283],[k*.674,3.236,-2.154],
      [k*.747,3.447,-2.169],[k*1.084,3.472,-2.169],[k*1.147,3.463,-2.165],
      [k*1.172,3.427,-2.126]],.012,copper)
    m.turn(k*1.172,3.427,-2.127,[[.018,-.035],[.025,-.029],[.025,-.013],[.037,-.009],
      [.038,.002]],brass,'z',16)
    for(const x of [.827,1.058]){
      const y=3.447+.074*(x-.747)
      f.cyl(k*x,y,-2.169,.019,.019,.026,brass,12,pi/2)
      f.box(k*x,y,-2.145,.023,.036,.032,iron)
    }
  }
  for(const y of [1.591,2.877]){
    f.box(0,y,-2.403,1.353,.032,.011,black)
    for(let i=0;i<14;i++)f.cyl(-.609+.092*i,y,-2.419,.014,.014,.03,iron,6,0,pi/2)
  }
  // Vacuum brake stand with turned handle and train pipe falling below.
  m.turn(-.951,2.283,-2.33,[[.065,-.817],[.065,-.772],[.048,-.741],
    [.048,-.138],[.073,-.087],[.093,-.039],[.093,.011],[.068,.029],[.038,.036]],iron)
  m.turn(-.951,2.283,-2.33,[[.071,.013],[.094,.018],[.094,.046],[.071,.061],
    [.048,.062,.43],[.047,.083],[0,.089]],brass)
  m.pipe([[-.951,2.364,-2.33],[-1.014,2.366,-2.406],[-1.076,2.371,-2.479]],.019,brass)
  m.turn(-1.076,2.438,-2.479,[[.019,-.077],[.029,-.059],[.025,-.038],
    [.022,.026],[.028,.059],[.023,.075],[0,.083]],wood)
  m.pipe([[-.951,2.263,-2.353],[-.856,2.261,-2.366],[-.795,2.173,-2.365],
    [-.795,1.484,-2.365]],.024,copper)
  m.finish()
}

// The firehole and its pool of light move as one when fitted to the
// shallower backhead on the 517. The aft limit is the bunker face.
export function firebox(frame,dz=0,dy=0){
  const f=placed(frame,0,dz,0,dy)
  const m=metalwork(f)
  // The back of the open slot is bright near the centre, dark around
  // the ash lip. A few fractured cinders stand forward of the firebed.
  const coals=new T.MeshBasicMaterial({color:'#ff8623',vertexColors:true,side:T.DoubleSide})
  const bed=new T.PlaneGeometry(.474,.188,29,12),p=bed.attributes.position
  const tint=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),wave=.5+.5*Math.sin(i*25.163+x*41+y*13)
    const v=1-.58*(x/.235)**2-.31*(y/.094)**2
    tint.push((.78+.41*wave)*v,(.37+1.18*wave)*v*v,wave*v)
    p.setZ(i,.021*wave)
  }
  bed.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  const fire=new T.Mesh(bed,coals)
  fire.position.set(0,1.806,-2.512)
  f.add(fire)
  f.box(0,1.844,-2.426,.672,.453,.072,black)
  f.box(0,1.962,-2.524,.529,.166,.054,iron)
  m.pipe([[-.261,1.724,-2.51],[-.25,1.99,-2.51],[-.208,2.034,-2.51],
    [0,2.052,-2.51],[.208,2.034,-2.51],[.25,1.99,-2.51],[.261,1.724,-2.51]],.022,'#534b43')
  f.box(0,1.678,-2.511,.679,.046,.194,'#655a55')
  m.turn(0,1.692,-2.608,[[.014,-.337],[.014,.337]],iron,'x')
  for(let i=-6;i<=6;i++){
    const x=i*.037,y=1.711+.019*Math.sin(i*4)
    f.box(x,y,-2.514,.044,.051,.046,'#551d0d',i*.14,i*.47,i*.81)
    f.box(x,y-.009,-2.55,.047,.042,.04,black,i*.03,i*.53,i*.73)
  }
  for(const k of [-1,1]){
    f.box(k*.287,1.869,-2.513,.044,.38,.048,iron)
    f.box(k*.292,1.869,-2.544,.013,.379,.018,steel)
    f.beam(0,1.893,-2.571,k*.284,2.006,-2.571,.026,red)
    for(const y of [1.75,2.006]){
      m.turn(k*.284,y,-2.55,[[.034,.038,.68],[.034,-.022],[.026,-.034],[.019,-.034]],
        iron,'z',16)
      f.cyl(k*.284,y,-2.587,.018,.018,.015,steel,6,0,pi/2)
    }
    for(let i=0;i<3;i++)f.cyl(k*(.067+i*.048),1.943,-2.548,.015,.015,.012,black,12,0,pi/2)
  }
  m.turn(0,1.893,-2.58,[[.033,.033],[.032,-.012],[.021,-.026],[0,-.029]],steel,'z',16)
  m.pipe([[-.286,2.013,-2.582],[-.313,2.086,-2.571],[-.338,2.119,-2.568],
    [-.351,2.187,-2.564]],.014,iron)
  m.finish()
  fire.userData.firebox=true
  let time=0
  function update(dt){
    time+=dt
    const heat=1+.13*Math.sin(12*time)+.08*Math.sin(17*time)
    coals.color.setRGB(1,.24*heat,.029)
  }
  return {update}
}
