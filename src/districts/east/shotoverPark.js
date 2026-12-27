import * as T from 'three'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {parcel,path,oval,lawn,gravel,pasture} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {arcade} from '../../colleges/magdalenCloister.js'
import {run,face,door,arch,pediment,stack,trim,sides,slate,iron,pi,oak,pane} from '../../architecture/range.js'
import {house,hip,sash,outbuilding,boundary,stone,buff,lime,brick} from './oldHeadingtonFabric.js'

// Shotover Park c.1910. OS 25-inch SP 58 06, NHLE 1001106 (park and
// entrances) and 1284986 (house), Wheatley Archive file 1935, Koenig,
// undated garden photograph. 1855 wings, open centre loggia, and
// blind attic lights. EA 1 m DTM/DSM gives the 4.5 m change of level
// across the house and a 19–21 m ridge from the garden terrace.
// Fenestration of the service buildings and planting are interpretive.
const cream='#dfd3b6',ash='#c5b18f',lead='#6d716c'

function villa(){
  // The west facade stands higher up the bank. Set the projecting
  // basement piers on the lower terrace without shearing the upper walls.
  const f=run(7404.4,-225.4,7405,-202.4),w=f.w,d=17.22
  const garden=face(f,0,-d,pi)
  masonry(f,0,5.85,-d/2,w,12.6,d,cream,0,'ashlar')
  masonry(f,0,-3.22,-7.03,w,5.65,14.04,ash,0,'ashlar')
  f.block(0,-d/2,w,d)
  hip(f,w,d,12.1,3.43,slate)
  for(const [y,h,c] of [[.18,.43,ash],[4.79,.21,trim],[9.07,.49,buff],[9.37,.22,lime],[12.37,.56,cream],[12.75,.17,trim]])
    f.box(0,y,-d/2,w+.52,h,d+.52,c)
  for(const k of sides)stack(f,k*6.77,14.46,-d/2,3,ash)
  // The seven east arches are recessed by a full bay depth.
  const unit=w/7
  for(let i=0;i<=7;i++){
    const x=(i-3.5)*unit
    masonry(garden,x,-2.31,-1.49,1.06,5.31,3,ash,0,'ashlar')
    garden.box(x,-1.72,.05,1.25,.21,.37,trim)
    garden.box(x,-4.3,.03,1.27,.57,.33,buff)
    if(i===7)continue
    arch(garden,x+unit/2,-1.71,1.17,1.22,.09,.25,cream)
    garden.box(x+unit/2,-3.04,-3.13,1.41,2.97,.18,oak)
  }
  garden.box(0,-.28,-1.49,w,.55,3,ash)
  const porch=face(f,0,.68)
  masonry(f,0,5.74,.34,9.99,12.94,.7,cream,0,'ashlar')
  for(const wall of [garden,f]){
    for(let i=-3;i<=3;i++){
      const x=i*unit,v=wall===f&&Math.abs(i)<2?porch:wall
      if(i||wall===garden)sash(v,x,2.56,1.42,2.62,3)
      sash(v,x,6.89,1.39,2.48,3)
      if(Math.abs(i)===2)v.box(x,10.86,.034,1.18,1.51,.09,buff)
      else sash(v,x,10.84,1.12,1.48,3)
      for(const y of [4.16,8.42]){
        v.box(x,y,.17,1.95,.15,.41,trim)
        for(const k of sides)v.box(x+k*.61,y-3.19,.123,.184,.31,.26,ash)
      }
      v.box(x-unit/2,10.94,.062,.38,2.75,.21,trim)
    }
    for(const k of sides)for(let j=0;j<16;j++)
      wall.box(k*(w/2-.26),.49+j*.54,.11,j%2?.51:.83,.51,.25,buff)
  }
  for(const k of sides){
    const wing=face(f,k*18.3,-.18),u=13.58
    masonry(wing,0,.61,-3.82,u,13.12,7.64,cream,0,'ashlar')
    wing.block(0,-3.82,u,7.64)
    hip(wing,u,7.64,7.17,2.18,slate)
    for(const y of [.24,4.83,7.19])wing.box(0,y,-3.82,u+.34,.28,8.02,buff)
    const east=face(wing,0,-7.64,pi)
    for(const wall of [wing,east])for(let i=0;i<4;i++){
      const x=(i-1.5)*3.37
      sash(wall,x,2.54,1.41,2.52,3)
      sash(wall,x,5.97,1.11,1.35,3)
      if(wall===east){
        arch(wall,x,-1.62,1.15,1.12,.14,.19,ash)
        sash(wall,x,-2.35,1.29,2.06,3)
      }
    }
    stack(wing,k*3.88,8.84,-3.75,3,ash)
    const side=face(f,k*w/2,-12.27,k*pi/2)
    for(const y of [2.47,6.86,10.84])for(const x of [-2.16,1.94])sash(side,x,y,1.18,y>9?1.4:2.15,3)
  }
  door(porch,0,2.07,3.27,oak)
  arch(porch,0,3.34,1.1,.66,.25,.19)
  for(let i=0;i<4;i++){
    const x=i*1.59-2.385
    porch.cyl(x,2.42,2.38,.18,.24,3.82,cream,12)
    for(const y of [.56,4.32])porch.box(x,y,2.38,.61,.31,.61,trim)
    for(const k of sides)porch.ball(x+k*.25,4.24,2.61,.137,.144,.11,buff)
    porch.box(0,.14*i-.25,1.66,6.24-i*.11,.66,3.82-.44*i,ash)
  }
  porch.box(0,4.61,1.38,5.86,.45,2.87,cream)
  pediment(face(porch,0,2.74),0,4.96,5.8,1.46,cream)
}

// Water levels are distinct on either side of the narrow earth dam.
// The sloping terrace and the drives are outside the two level basins.
const pools=[
  [91.91,[[7551,-218],[7555,-231],[7566,-245],[7642,-242],[7651,-230],[7651,-198],[7643,-189],[7564,-189],[7555,-202]]],
  [91.14,[[7661,-240],[7968,-242],[7968,-206],[7661,-202]]]
]
export function gradeShotover(){
  for(const [datum,ring] of pools){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
    const west=Math.min(...xs),north=Math.min(...zs),east=Math.max(...xs),south=Math.max(...zs)
    gradeTerrain(west-5,north-5,east+5,south+5,(x,z,h)=>{
      const [a,b]=grid(x,z)
      const distance=Math.max(west-a,a-east,north-b,b-south)
      return h+T.MathUtils.clamp((5-distance)/4,0,1)*(datum-64-.13-h)
    })
  }
}

function formalGarden({stand,line,reserve}){
  parcel([[7422,-262],[7535,-267],[7542,-251],[7987,-252],[7987,-193],
    [7663,-192],[7634,-175],[7421,-172]],lawn)
  parcel([[7369,-226],[7404,-228],[7405,-201],[7368,-201]],gravel)
  path([[7445,-182],[7443,-253],[7534,-256],[7536,-184],[7445,-182]],2.2)
  path([[7425,-214],[7535,-217]],2.54)
  path([[7444,-256],[7426,-256],[7428,-180],[7445,-180]],2.4)
  oval(7480,-215.5,9,9,0,gravel,.77)
  oval(7480,-215.5,6.64,6.64,0,{colour:'#638178',height:0,priority:22})
  const jet=site(0,0,7480,-215.5)
  jet.cyl(0,.13,0,.69,.96,.55,ash,12)
  jet.cyl(0,1.08,0,.27,.39,1.84,buff,12)
  jet.cyl(0,1.84,0,1.32,.4,.52,trim,16)
  for(const [level,ring] of pools){
    const [a,b]=ring[0],f=site(0,0,a,b)
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x-a,b-z)))
    const sheet=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshPhongMaterial({color:'#596f69',specular:'#dae1dd',shininess:32}))
    sheet.rotation.x=-pi/2
    sheet.position.y=level-64-f.height
    f.add(sheet)
    parcel(ring,{colour:'#617b6e',height:0,priority:22})
  }
  // Turn on the forecourt, before the end piers. The last yards
  // approach the central opening squarely from both banks.
  for(const [points,width] of [
    [[[7548,-253],[7580,-253],[7660,-249],[7870,-249],[7968,-249],[7984,-223.7]],2],
    [[[7540,-180],[7622,-182],[7656,-197],[7915,-199],[7972,-199],[7984,-223.7]],1.8],
    [[[7984,-223.7],[7988.8,-223.8],[7990,-225]],1.8],
    [[[7656,-249],[7656,-197]],2]
  ]){
    reserve(points,width)
    path(points,width)
  }
  // The last willow has to stand outside the turn to the temple.
  for(const [a,b] of [[7553,-234],[7621,-185],[7840,-193],[7971,-253]])
    stand(a,b,10,false,4,true,'willow')
  // Both temple axes stay open. Rows and individual standards are
  // selected from OS symbols rather than filling the park uniformly.
  line([[7421,-276],[7504,-271],[7617,-264],[7696,-254],[7850,-256],[7981,-259]],15,14,17)
  line([[7440,-166],[7589,-174],[7642,-183],[7771,-191],[7928,-190]],18,11,15)
}

function buildings(){
  // Gothic Temple facing west over the Long Canal. The OS marks the
  // Gas House here. NHLE 1001106 describes the three open arches.
  const t=run(7986.8,-229.6,7987.2,-217.8)
  masonry(t,0,8.56,-3.81,t.w,5.03,7.64,buff,0,'ashlar')
  masonry(t,0,2.41,-5.78,t.w,7.43,3.65,stone)
  t.footprint(0,-3.8,t.w,7.6)
  t.obstacle(0,-5.78,t.w,3.65)
  t.gable(0,11.06,-3.81,7.62,4.47,t.w,buff,pi/2)
  const bay=(t.w-.9)/3
  arcade(t,3*bay,3,bay-.9,3.85,1.91,.9,6.1)
  for(const k of sides)for(let j=0;j<2;j++){
    const x=k*(j+.5)*bay,depth=j?4:1
    masonry(t,x,2.48,-depth/2,.9,7.3,depth,buff,0,'ashlar')
    t.obstacle(x,.28-depth/2,.9,depth+.56)
    t.box(x,4.97,.1,.9,12.24,.88,ash)
    t.box(x,3.85,.05,1.13,.29,1.19,trim)
    t.cyl(x,12.31,.1,.04,.59,2.95,buff,4,0,0,pi/4)
  }
  t.cyl(0,9.11,.11,1.75,1.75,.32,trim,24,0,pi/2)
  t.cyl(0,9.11,.29,1.44,1.44,.21,pane,24,0,pi/2)
  for(let i=0;i<10;i++){
    const a=i*pi/5
    t.beam(0,9.11,.43,1.47*Math.cos(a),9.11+1.47*Math.sin(a),.43,.12,cream)
  }
  for(let i=-5;i<=5;i++)t.box(i*1.09,15.64-Math.abs(i)*.79,.19,.78,1.02,.68,trim)
  t.cyl(0,16.43,0,.03,.54,2.83,buff,4)
  const oct=site(0,0,7227,-30)
  oct.cyl(0,-.35,0,5.31,5.84,1.51,stone,8)
  oct.cyl(0,6.21,0,5.14,5.3,.89,buff,8)
  oct.ball(0,6.44,0,4.85,3.24,4.85,lead)
  oct.cyl(0,9.89,0,.24,.32,.81,trim,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8,p=face(oct,4.42*Math.sin(a),4.42*Math.cos(a),a)
    p.box(0,2.87,0,.98,6.13,1.03,buff)
    p.obstacle(0,0,.98,1.03)
    p.box(0,5.58,0,1.37,.57,1.38,trim)
    if(i%2===0)arch(face(oct,0,0,i*pi/4),0,4.11,1.47,1.49,4.11,.35,buff)
  }
  oct.footprint(0,0,9,9)
  const ob=site(0,0,7222,-212.5)
  ob.box(0,1.17,0,2.67,3.78,2.67,stone)
  ob.box(0,3.14,0,3.1,.37,3.1,trim)
  ob.cyl(0,8,0,.55,1.54,9.6,buff,4,0,0,pi/4)
  ob.cyl(0,13.43,0,.01,.59,1.27,stone,4,0,0,pi/4)
  ob.block(0,0,2.69,2.69)
  // The brick service court, earlier range and walled kitchen garden.
  house(7445.8,-117.8,7459.7,-101.3,11.75,5.45,2.97,brick,2)
  outbuilding(7458.2,-97.5,7463.1,-79.6,7.5,4.03,2.73,stone)
  outbuilding(7427,-128.7,7442,-128.1,3.51,2.78,1.64,brick)
  for(const p of [[7432,-39.4,7444,-39.1],[7448,-39.1,7461,-38.7],
    [7436.3,-25.3,7437,-39.2],[7454.5,-38.9,7454,-25.1],
    [7444.5,-25.3,7430,-25.6],[7460,-25,7448,-25.3]])outbuilding(...p,6,5.39,3.02,brick)
  outbuilding(7431.5,24,7430.6,51,6.31,4.16,2.64,stone)
  outbuilding(7437.6,20,7437.2,35.1,6.73,4.61,3.21,brick)
  boundary([[7415,-160],[7484,-163],[7589,-170],[7586,-116],[7492,-97],[7473,-93]],2.51)
  // The cross-hatched glasshouses lean against the long north wall.
  house(7448,-158.7,7462.5,-159.6,5.92,3.47,1.81,brick)
  outbuilding(7467.4,-129.2,7484.4,-130,2.37,2.52,1.14,brick)
  for(const [a,b,A,B] of [[7448,-155,7523,-159.7],[7527,-160,7545,-161]]){
    const f=run(a,b,A,B)
    f.box(0,1,-1.97,f.w,3.25,3.94,'#8c9d98')
    f.box(0,3.16,-1.97,f.w,.14,4.21,'#9bab9e',0,0,.27)
    f.block(0,-1.97,f.w,3.94)
    const n=Math.ceil(f.w/1.53)
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5)
      f.box(x,1.13,0,.073,3.15,.094,cream)
      f.beam(x,2.63,.04,x,3.74,-3.95,.084,trim)
    }
  }
  house(7006,-293,7028,-292,7.73,5.34,2.48,stone,2)
  const dove=site(0,0,7050,-302)
  dove.cyl(0,2.54,0,3.3,3.3,7.13,stone,8)
  dove.cyl(0,7.15,0,.41,3.69,3.19,slate,8)
  dove.block(0,0,6.31,6.31)
  house(7254,-603,7267,-604,7.3,3.93,3.25,buff)
  house(6657,621,6667,628,8.43,3.61,3.13,stone)
  outbuilding(6628,606,6637,594,7.86,3.2,2.07,stone)
  for(const [a,b,turn] of [[7249,-625,.12],[6653,630,.69]]){
    const f=site(0,0,a,b,turn)
    for(const k of sides){
      f.box(k*3.52,1.32,0,1.05,4.14,1.05,buff)
      f.box(k*3.52,3.32,0,1.27,.26,1.27,trim)
      f.ball(k*3.52,3.85,0,.41,.44,.41,cream)
      f.obstacle(k*3.52,0,1.05,1.05)
      for(let j=0;j<12;j++)f.box(k*3.21,1.1,j*.24,.082,2.37,.06,iron)
      for(const y of [.15,2.03])f.box(k*3.21,y,1.32,.07,.088,2.69,iron)
    }
  }
}

// NHLE 1001106 and the 25-inch tree symbols. The central vista
// crosses the park from the Octagon Pond to the Gothic Temple.
// Preserve its openings and the diagonal ride up to the house.
export function shotoverPark(s,planting){
  const {line,wood,stand}=planting
  villa()
  formalGarden(planting)
  buildings()
  parcel([[6916,-292],[7110,-656],[7244,-621],[7262,-477],[7361,-292],[7279,-265]],pasture)
  parcel([[7001,-219],[6998,-266],[7220,-275],[7388,-289],[7393,-92],[7304,-71],[7261,-103]],lawn)
  oval(6962,-206,35.3,23.6,0,{colour:'#627768',height:0,priority:21})
  path([[6914,-211],[6926,-238],[6975,-241],[6992,-231],[7003,-215]],2.23)
  path([[6914,-211],[6932,-179],[6984,-176],[7003,-193],[7003,-215]],2.23)
  planting.walk([[6992,-181],[7040,-147],[7172,-59],[7226,-32],[7297,-82],[7356,-136],[7398,-190]],2.4)
  planting.walk([[7225,-116],[7226,-32],[7271,-8],[7352,28],[7377,29]],2.06)
  // Stagger the two verges. The southernmost pair frames the lodge.
  for(const k of sides){
    const points=[[6665,611],[6748,503],[6820,407],[6908,309],[6986,230],[7053,157],[7134,76],[7185,22]]
    line(points.map(([a,b])=>[a+k*8,b+k*7]),16.2,14,20)
  }
  line([[7240,-22],[7308,-24],[7366,-27]],12,12,17)
  line([[7241,-42],[7305,-45],[7362,-47]],13,13,17)
  line([[7391,-165],[7393,-101],[7395,-31],[7390,18]],13,14,18)
  wood([[6996,-258],[7207,-279],[7373,-304],[7394,-271],[7329,-255],
    [7203,-242],[7108,-240],[7023,-231]],16,11,18,.24)
  wood([[7006,-179],[7092,-180],[7170,-139],[7207,-106],[7207,-73],[7174,-70],[7112,-106]],15,11,20,.22)
  wood([[7181,-64],[7212,-45],[7204,-16],[7221,-12],[7264,-18],[7309,-19],
    [7355,-23],[7353,26],[7306,26],[7213,12],[7197,-4]],14,12,18,.35)
  wood([[7259,-59],[7275,-95],[7338,-100],[7370,-122],[7371,-57]],15,12,18,.32)
  wood([[7402,-306],[7429,-300],[7442,-267],[7419,-262]],13,12,17,.47)
  wood([[7973,-268],[8008,-253],[8016,-221],[8005,-192],[7970,-189],
    [7984,-205],[7997,-215],[7993,-236],[7972,-239]],12,12,17,.55)
  // The park's north lawn has widely separated standard trees,
  // with smaller groups at the mile stone and the two gates.
  for(const [x,z] of [[7020,-614],[7051,-600],[7114,-614],[7147,-604],[7216,-591],
    [7227,-547],[7158,-540],[7177,-484],[7197,-454],[7202,-408],[7232,-448],[7114,-422],
    [7127,-363],[7139,-338],[7192,-337],[7285,-346],[7018,-352],[7067,-380],[6995,-432],
    [6942,-397],[6923,-355],[6964,-428],[7239,-584],[7300,-560],[7334,-506],[7384,-487],
    [7399,-456],[7420,-452],[7422,-393],[7387,-399],[7358,-412],[7431,-369],
    [7329,-432],[7328,-401],[7334,-370],[7490,-390],[7516,-421],[7524,-359],
    [7437,-465],[7299,-534],[7462,-470],[7350,-151],[7311,-150],[7260,-156]])
    stand(x,z,13.68+4.37*Math.cos(x+z))
  for(const ring of [
    [[7487,-484],[7508,-486],[7562,-460],[7604,-432],[7629,-397],[7570,-415],[7501,-439]],
    [[7648,-426],[7700,-399],[7757,-374],[7784,-343],[7750,-355],[7687,-385]],
    [[7784,-370],[7808,-364],[7848,-341],[7884,-313],[7844,-325]],
    [[7238,-366],[7288,-349],[7302,-328],[7246,-330]],
    [[7304,-450],[7350,-482],[7386,-462],[7366,-438]],
    [[7301,-590],[7371,-553],[7406,-526],[7396,-519],[7319,-558]]
  ])wood(ring,19,12,19)
  line([[6885,-244],[6919,-352],[6984,-495],[7035,-566]],20,12,17)
  line([[7006,-225],[7103,-226],[7191,-225],[7213,-224]],15.5,11,15)
  line([[7008,-195],[7109,-197],[7182,-198]],16,10,16)
}
