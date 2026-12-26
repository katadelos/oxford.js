import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,passage,pitch,slate,iron,oak} from '../../architecture/range.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {pad,room,range,entry,glazed,slab,stone,dress,chimney,timber} from './asthallFabric.js'

// Worsham Mill in 1908. OS 25-inch SP2910 plot 81a, Historic England
// 905061 (RCHME textile mills 116). EA last-return ridge levels about
// 101.5, 103 and 105 m OD. The earlier print POX0069788 is undated.
// Retain its segment heads, rail and low wing, not its overall length.
// Omit the late factories now hiding the yard in the April 2025 views.
const source='OS SP2910 81a, HE 905061, POX0069788. EA 1 m DSM'
const coursed=material('rubble','#bba582'),shutters='#51564a'
const estimated='Window schedule on the extension, wheel gear, fittings and datestone position inferred'

function factoryLight(f,x,y,w=1.54,h=1.72){
  f.opening({id:'iron'+x+'-'+y,x,y,width:w,height:h,kind:'segmental',
    rise:.213,lights:3,rows:5,bars:1,trim:material('iron','#484a40')})
  const r=w/2+.14,b=(r*r+.22*.22)/.44,t=Math.asin(r/b)
  for(let j=-3;j<=3;j++){
    const a=j*t*2/7
    f.box(x+b*Math.sin(a),y+h/2+.096+b*(Math.cos(a)-1),.04,2*b*t/7-.009,j?.178:.26,.165,
      j?stone:dress,0,-a)
  }
}

function takingIn(f,x,through=false){
  for(let i=0;i<3;i++){
    const y=i*2.673
    if(!i&&through)entry(f,'loading',x,1.48,2.32,'right',shutters)
    else{
      f.door({id:'shutters'+i,x,width:1.87,height:2.23,sill:y+.07,kind:'boarded',paired:true,paint:shutters,trim:timber})
      for(const k of sides)for(const u of [.434,1.86])f.box(x+k*.584,y+u,.033,.736,.081,.047,iron)
    }
    f.box(x,y-.029,.076,2.22,.159,.45,dress)
    f.box(x,y+2.417,.051,2.25,.146,.315,dress)
  }
  f.box(x,7.963,.964,.223,.204,2.376,oak)
  f.beam(x-.971,7.45,.061,x,7.95,1.61,.095,oak)
  f.cyl(x,7.719,1.989,.168,.168,.107,iron,14,pi/2)
  for(const k of sides)f.box(x+.14*k,6.45,1.99,.028,2.54,.028,timber)
  f.cyl(x,5.19,1.99,.13,.13,.095,iron,10,pi/2)
  f.beam(x,5.18,1.99,x,4.988,1.99,.043,iron)
}

function wheelHouse(root){
  const f=face(root,-1.01,1.66),d=10.54,h=8.69,w=15.8
  const model=building(f,{id:'worsham/wheels',width:w,depth:d,eaves:h,wall:stone,period:1908,
    base:-1.37,roof:{rise:2.64,cover:slate},source,inferred:estimated})
  // The central pier takes both axles. Continued use of the original
  // paired wheels after enlargement cannot be established from the arches.
  for(const k of sides){
    const bay=face(root,k*2.33,1.66)
    bay.w=4.66
    passage(bay,d,2.04,1.94,.19,1.29,stone.tint)
    model.part('arch'+k,{kind:'passage',x:k*2.33+1.01,y:.27,width:3.88,height:2.44,spring:.19,rise:1.29})
    bay.cyl(0,.13,-3.94,.158,.158,4.52,iron,10,pi/2)
    for(let i=0;i<16;i++){
      const t=i*pi/8
      const y=1.61*Math.sin(t),z=1.61*Math.cos(t)
      bay.box(0,.13+y,-3.94+z,3.43,.107,.355,oak,0,0,-t)
      if(i%2===0)for(const j of sides)bay.beam(j*1.41,.13,-3.94,j*1.41,.13+y,-3.94+z,.116,timber)
    }
    for(let i=-7;i<=7;i++)bay.beam(i*.231,-1.17,-d-1.11,i*.231,.986,-d-.21,.058,iron)
    bay.box(0,.91,-d-.28,3.72,.11,.128,iron)
  }
  for(const [a,b] of [[-8.91,-4.66],[4.66,6.89]]){
    const x=(a+b)/2+1.01
    f.box(x,.11,-d/2,b-a,3.86,d,stone)
    f.block(x,-d/2,b-a,d)
  }
  f.box(0,(h+2.04)/2,-d/2,w,h-2.04,d-.32,stone)
  for(const k of sides){
    const g=k===1?f:face(f,0,-d,pi)
    const p=model.elevation(k===1?'tailrace':'headrace',g,{base:2.04,skin:true})
    for(const x of [-6.78,-2.33,2.33,5.78])
      for(const y of [4.107,6.96])factoryLight(p,(x+1.01)*k,y,Math.abs(x)>4?1.11:1.62,1.61)
    g.box(0,h-.136,.089,w+.05,.211,.316,dress)
  }
  pitch(f,0,h,-d/2,w,d,2.64,slate,stone)
  for(const k of sides){
    const x=k*4.77
    root.box(x,-.93,9.66,.57,2.82,16.11,stone)
    root.box(x,.54,9.66,.71,.197,16.12,dress)
    root.obstacle(x,9.66,.57,16.11)
    for(let i=0;i<=6;i++){
      const z=1.98+i*2.59
      root.box(x,1.21,z,.087,1.29,.087,iron)
      root.ball(x,1.89,z,.083,.084,.083,iron)
    }
    for(const y of [1.14,1.82])root.box(x,y,9.75,.067,.067,15.63,iron)
  }
}

function newMill(root){
  const f=face(root,20.99,1.62)
  f.w=28.18
  const d=18.21,h=8.121
  pad(f,d,f.datum,1.27)
  const {front,rear,ends}=room('worsham/1902',f,d,h,4.91,source,estimated,{cover:slate,wall:coursed,ceiling:2.728})
  for(const p of [front,rear]){
    for(let i=-4;i<=4;i++){
      const x=i*3.12
      if(p===front&&i===-1)takingIn(p,x,true)
      else{
        glazed(p,'works'+i,x,1.42,1.7,1.69,3,1.67,'#534e45')
        for(const y of [4.09,6.79])factoryLight(p,x,y,1.69,1.71)
      }
    }
    for(const k of sides){
      for(let i=-2;i<19;i++){
        const width=i%2?.63:.39
        p.box(k*(14.09-width/2),i*.426+.17,.036,width,.392,.165,dress)
      }
      p.cyl(k*12.97,3.91,.176,.076,.076,8.3,iron,8)
    }
    p.box(0,8.02,.212,28.51,.173,.17,iron)
  }
  const gable=ends[1]
  for(let i=-2;i<=2;i++){
    if(i)for(const y of [1.42,4.09,6.79])factoryLight(gable,i*3.51,y,1.57,1.69)
    else takingIn(gable,0)
  }
  gable.box(0,9.29,.124,1.73,.87,.27,dress)
  gable.sign('1902',0,9.29,.261,1.34,.57,dress.tint,iron)
  for(const k of sides)gable.beam(k*9.21,8.17,.099,0,13.17,.099,.191,dress)
  for(const x of [-7.61,-4.36])for(const y of [1.42,4.09,6.79])factoryLight(ends[-1],x,y,1.43,1.61)
  for(const p of Object.values(ends)){
    p.cyl(0,10.89,.091,.73,.73,.23,dress,20,0,pi/2)
    p.cyl(0,10.89,.224,.535,.535,.047,iron,20,0,pi/2)
    for(let i=-2;i<=2;i++)p.box(0,10.89+i*.179,.27,1.04-.091*Math.abs(i),.073,.107,oak)
  }
  // Timber joists on cast columns. Keep the gangway from the
  // taking-in door through the first three lines of bearings.
  for(let i=-3;i<=4;i++){
    const x=(i-.5)*3.12
    f.box(x,2.522,-d/2,.199,.237,d-.71,timber)
    for(const z of [-4.69,-9.14,-13.58]){
      f.cyl(x,1.21,z,.091,.103,2.43,iron,9)
      for(const y of [.134,2.36])f.cyl(x,y,z,.159,.163,.19,iron,9)
      f.obstacle(x,z,.292,.292)
    }
  }
  for(const x of [-8.95,3.69,8.84])for(const z of [-3.03,-8.19,-13.68]){
    for(const j of sides){
      f.box(x+j*.94,.676,z,.168,1.284,2.71,timber)
      f.box(x,1.282,z+1.14*j,2.28,.135,.193,oak)
      f.cyl(x,.913,z+j*.796,.216,.216,1.731,'#ac9f81',10,pi/2)
    }
    f.obstacle(x,z,2.23,2.7)
  }
}

export function worshamMill(){
  const root=site(0,0,-21135.6,-4177.7,-.9567)
  const f=placed(root,0,0,0,burfordLevel(-4177.7,-21135.6)+.89-root.height)
  wheelHouse(f)
  newMill(f)
  // Separate ridges either side of the wheel house. The print shows
  // six axes above the pound with the taking-in door off centre.
  const west=face(f,-15.76,.71)
  west.w=13.7
  const block=range('worsham/spinning',null,7.32,7.77,1.87,{frame:west,source,cover:slate,ends:[]})
  for(const side of [block.front,block.rear])for(let i=-2;i<=2;i++)
    for(const y of [1.44,4.11,6.64])factoryLight(side,i*2.71,y,1.39,1.51)
  const end=face(f,-30.79,.62)
  end.w=16.36
  const old=range('worsham/old',null,13.39,5.32,3.56,{frame:end,source,cover:slab})
  for(const side of [old.front,old.rear])for(let i=0;i<6;i++){
    const x=(i-2.5)*2.66
    if(i===4)entry(side,'taking-in',x,1.69,2.36,false,timber)
    else factoryLight(side,x,1.48,1.46,1.65)
    factoryLight(side,x,4.02,1.31,1.39)
  }
  for(const x of [-4.43,0,4.43])for(const y of [1.57,4.02])factoryLight(old.ends[-1],x,y,1.42,1.51)
  chimney(end,-5.61,8.51,-6.69,3)
}
