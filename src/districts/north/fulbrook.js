import {run,face,arch,pitch,opening,door,stack,trim,iron,oak,lead,pi,sides} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel,pasture} from '../../landscape/cover.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {range,gabled,rubble,honey,ashlar,stoneRoof,green,blue} from './burfordStone.js'

// Fulbrook, c.1905. OS 25-inch SP2512–13 and Environment Agency
// metre DSM/DTM sections. Kelly's Oxfordshire p.96 (Leicester
// Historical Directories, p16445coll4/307662) describes the church
// after the 1892 restoration, the tomb, yew and 1874 National School.
// NHLE 1199969, St James the Great. The tower height, porch shafts,
// tracery and exact placing of the graves and yew are approximate.
function stJames(g){
  const f=run(-25173.05,-6525.94,-25155.12,-6528.92)
  function block(x,z,w,d,h){
    f.box(x,h/2-.85,z,w,h+1.7,d,rubble)
    f.block(x,z,w,d)
    f.box(x,.49,z,w+.26,.21,d+.26,ashlar)
  }
  // West tower and nave both hide their roof leads behind plain copings.
  block(-6.7,-2.71,4.6,5.42,12.63)
  for(const y of [6.74,12.11,12.63])f.box(-6.7,y,-2.71,4.85,.17,5.67,trim)
  f.box(-6.7,12.73,-2.71,4.18,.05,5.01,lead)
  for(let i=0;i<4;i++){
    const t=face(face(f,-6.7,-2.71,i*pi/2),0,i%2?2.3:2.71)
    lancet(t,0,8.87,1.56,2.31,2,.57,true)
    if(i===3)lancet(t,0,1.19,.74,2.75,1,.52)
    for(const k of sides)for(let j=0;j<25;j++){
      const w=j%2?.48:.32
      t.box(k*((i%2?2.71:2.3)-w/2),.265+j*.493,.014,w,.48,.07,j%3?honey:ashlar)
    }
  }
  block(2.3,-2.71,13.4,5.42,6.19)
  f.box(2.3,6.17,-2.71,13.54,.19,5.71,trim)
  f.box(2.3,6.25,-2.71,13.09,.06,4.99,lead)
  for(const x of [-3.11,2.99])opening(f,x,3.07,1.39,2.22,2,1)
  lancet(f,6.82,1.77,1.72,2.96,2,.82)
  // The north aisle ends against a taller cross-gable.
  block(-3,-6.93,12,3.02,3.86)
  f.box(-3,4.65,-6.93,12.22,.18,3.64,stoneRoof,0,0,-.496)
  const north=face(f,-3,-8.44,pi)
  for(const k of sides)opening(north,k*3.57,2.28,1.28,1.69,2,1)
  arch(north,0,1.74,.83,.83)
  for(const k of sides)north.box(k*.83,.85,.137,.18,1.78,.19,trim)
  block(6,-8.88,6,6.92,4.23)
  pitch(face(f,6,-8.88,pi/2),0,4.23,0,6.92,6,2.69,stoneRoof,rubble)
  lancet(face(f,6,-12.34,pi),0,1.48,1.91,3.44,2,1.13)
  for(const k of sides)opening(face(f,6+k*3,-10.36,k*pi/2),0,2.29,1.32,1.77,2,1)
  block(12.49,-2.98,6.98,4.74,4.66)
  pitch(f,12.49,4.66,-2.98,6.98,4.74,2.44,stoneRoof,rubble)
  lancet(face(f,15.98,-2.98,pi/2),0,1.26,2.37,3.77,3,1.23)
  const chancel=face(f,12.49,-.61)
  for(const k of sides)opening(chancel,k*2.22,2.53,1.22,1.82,2,1)
  door(chancel,0,.84,1.88,oak)
  lancet(face(f,12.49,-5.35,pi),.61,1.52,.65,2.19,1,.53)
  // Recessed round-headed doorway within the open south porch.
  const porch=face(f,-.45,2.42)
  for(const k of sides){
    block(-.45+k*1.24,1.21,.45,2.42,2.99)
    porch.cyl(k*.995,1.07,.037,.116,.129,2.18,trim,10)
    porch.box(k*.995,2.16,.055,.38,.225,.41,ashlar)
    porch.beam(k*.995,2.21,.121,k*.706,2.67,.121,.18,trim)
    porch.beam(k*.706,2.67,.121,0,3.04,.121,.18,trim)
    f.box(-.45+k*.86,.92,.104,.19,1.96,.22,trim)
  }
  gabled(porch,0,2.95,2.98,2.54,1.48,rubble)
  f.box(-.45,.93,.035,1.58,2.02,.091,oak)
  for(let j=-7;j<=7;j++)f.box(-.45+j*.103,1.89,.053,.106,1.66*Math.sqrt(1-j*j/60),.079,oak)
  arch(f,-.45,1.89,.86,.86,.158,.19)
  for(const y of [.59,1.62])f.box(-.45,y,.121,1.51,.074,.065,iron)

  const yard=[[-25183,-6566],[-25127,-6566],[-25122,-6517],[-25167,-6509],[-25174,-6519],[-25191,-6516]]
  parcel(yard,lawn)
  boundary([[-25166.9,-6509],[-25174,-6519],[-25191,-6516],[-25189,-6531],[-25186,-6547],yard[0]])
  boundary([[-25162,-6510],[-25142,-6513],yard[2],[-25124,-6540],yard[1]],1.12)
  hedge([yard[0],yard[1]],1.35)
  for(const a of [-25166.8,-25162.05]){
    const p=run(a-.5,-6509.97,a+.5,-6509.97)
    p.box(0,.51,0,.58,2.13,.58,rubble)
    p.box(0,1.61,0,.75,.21,.75,trim)
  }
  path([[-25187,-6517],[-25174,-6521],[-25164.8,-6511]],1.26)
  tree(g,-25178,-6526,10.7,1,true)
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    if((i*3+j)%7===0)continue
    const a=-25176+i*5.39,b=-6517-j*3.72-i*.39
    if(a<-25164||a>-25147&&b<-6527||a<-25146&&b<-6526)continue
    const t=run(a,b,a+.18,b+.94)
    t.box(0,.296,0,.71,1.19,.166,j%3?honey:ashlar)
    t.ball(0,.859,0,.355,.266,.086,j%3?honey:ashlar)
  }
  const tomb=run(-25161,-6526,-25159,-6526)
  tomb.box(0,.28,0,1.94,1.13,.96,rubble)
  tomb.box(0,.89,0,2.18,.179,1.12,trim)
  tomb.obstacle(0,0,2.04,1)
}

// Wesleyan chapel at 109, National School at 98. Hatching and the
// school plan give the projecting west end. Window forms, door and
// bell openings inferred, as are colours and the public house signs.
function chapelAndSchool(){
  const f=run(-25173.54,-6438.92,-25165.81,-6441.03)
  f.box(0,1.66,-3.09,f.w,5.61,6.18,honey)
  f.block(0,-3.09,f.w,6.18)
  gabled(f,0,f.w,4.44,6.33,2.79,honey)
  door(f,0,1.37,2.53,blue)
  arch(f,0,2.74,.89,.63)
  for(const k of sides){
    lancet(f,k*2.34,1.03,1.04,2.83,1,.62)
    lancet(face(f,k*f.w/2,-3.48,k*pi/2),0,1.13,1.26,2.66,1,.66)
  }
  f.sign('WESLEYAN CHAPEL',0,4.13,.131,3.74,.43,ashlar,oak)
  f.ball(0,5.57,.016,.46,.46,.071,trim)
  f.ball(0,5.57,.048,.35,.35,.079,blue)
  const s=run(-25035.62,-6532.86,-25026.18,-6532.31)
  s.box(0,1.75,-5.26,s.w,5.57,10.52,rubble)
  s.block(0,-5.26,s.w,10.52)
  gabled(s,0,s.w,4.51,10.66,3.28,rubble)
  for(const p of [s,face(s,0,-10.52,pi)])for(const k of sides)
    opening(p,k*2.16,2.55,2.97,2.56,4,2)
  const west=face(s,-s.w/2,-5.26,-pi/2)
  for(const x of [-3.71,-.52,3.04])opening(west,x,2.47,2.16,2.74,3,2)
  stack(s,3.78,5.19,-7.48,2,honey)
  s.sign('NATIONAL SCHOOL',0,5.18,.151,3.79,.42,ashlar,oak)
  barn([-25023.7,-6538.1,-25019.3,-6538.1],3.05,2.48,1.45,stoneRoof)
  boundary([[-25043,-6530.6],[-25012,-6530.2],[-25014,-6545.3],[-25041,-6547]],.93)
  path([[-25047,-6535],[-25039,-6534],[-25033,-6531.3]],1.45)
}

// Read the linear plots against the OS edges. The inn names come
// from the plate. Cottage divisions, stacks and fenestration inferred.
function hill(){
  range(25470.3,6316.9,25496.65,6299.7,[
    [6306.08,6.09,4.53,2.27,'ccsdc',rubble,'attic','cccc',green,'CARPENTERS’ ARMS'],
    [6299.7,5.42,4.09,2.54,'cdc',honey,'','cc']
  ])
  house([-25540.44,-6270.36,-25553.49,-6262.28],5.39,4.31,2.27,'ccddc','cccc')
  house([-25506.27,-6292.22,-25514.92,-6288.3],8.55,5.08,2.31,'sds','sss')
  house([-25459.68,-6327.38,-25468.99,-6320.44],4.22,4.12,1.91,'dcc','cc')
  house([-25544.41,-6212.74,-25528.32,-6215.61],10.23,5.13,3.08,'scdcs','sssss')
  house([-25354.2,-6368.01,-25330.34,-6369.06],5.58,4.32,2.22,'cdcdccdccd','cccccccc')
  house([-25349.96,-6350.48,-25323.34,-6350.7],6.62,4.54,2.52,'dccdcccdcc','cccccccc')
  house([-25323.49,-6362.48,-25325.2,-6378.13],5.43,4.11,2.34,'ccdcc','ccc')
  house([-25295.31,-6366.17,-25284.67,-6368.04],6.89,4.43,2.87,'dmc','cc')
  house([-25272.24,-6389.06,-25283.66,-6385.91],9.48,5.21,2.82,'sds','sss')
  range(25242.76,6400.87,25270.81,6391.02,[
    [6397.4,5.1,4.93,2.15,'cdc',honey,'','ccc'],
    [6394.24,5.67,4.26,2.09,'dc',rubble,'attic','cc'],
    [6391.02,5.52,4.41,2.37,'ccd',rubble,'','ccc']
  ])
  house([-25223.83,-6414.17,-25233.88,-6411.49],4.55,4.17,2.22,'cdc','cc')
  // Detached stores, byres and the rear ranges in OS plots 128, 125, 122 and 120.
  for(const p of [
    [[-25543.42,-6242.68,-25541.27,-6235.93],4.48],
    [[-25546.53,-6229.71,-25537.47,-6231.38],4.72],
    [[-25464.62,-6308.67,-25463.84,-6298.4],4.24],
    [[-25328.51,-6333.84,-25322.67,-6333.71],7.97],
    [[-25281.31,-6372.1,-25282.42,-6350.13],3.81],
    [[-25277.04,-6345.88,-25277.58,-6322.05],4.62],
    [[-25297.1,-6335.32,-25282.69,-6334.8],4.14],
    [[-25242.27,-6375.32,-25243.13,-6352.15],4.87],
    [[-25236.42,-6350.76,-25236.28,-6342.75],6.48]
  ])barn(...p,2.71,1.87,stoneRoof)
  boundary([[-25515,-6280],[-25431,-6294],[-25428,-6318],[-25421,-6351]],.89)
  hedge([[-25325,-6349],[-25325,-6311],[-25298,-6308],[-25298,-6394]])
  hedge([[-25556,-6258],[-25552,-6227],[-25547,-6205],[-25504,-6192]])
  hedge([[-25544,-6283],[-25513,-6304],[-25478,-6327],[-25442,-6351],[-25393,-6383]])
}

function village(){
  // Both sides of Church Lane, small courts on the west branch.
  house([-25215.3,-6458.49,-25206.21,-6459.41],11.57,4.63,2.49,'cdc','ccc')
  house([-25215.81,-6489.4,-25206.92,-6490.51],8.27,4.46,2.63,'dccc','ccc')
  house([-25202.46,-6491.68,-25205.42,-6514.54],4.09,3.74,2.29,'cdcccdcc','cccccc')
  house([-25188.04,-6483.49,-25177.99,-6483.99],8.34,4.25,2.76,'cdc','cc')
  house([-25177.91,-6483.99,-25169.65,-6484.17],18.79,4.81,2.67,'scd','ssc')
  house([-25168.55,-6484.71,-25163.51,-6484.98],5.18,4.34,2.27,'dc','cc')
  house([-25175.52,-6466.5,-25163.43,-6469.21],5.75,4.23,2.38,'mcd','cc')
  house([-25149.71,-6485.77,-25143.45,-6468.49],5.97,4.61,2.49,'ccddcc','cccc')
  house([-25119.21,-6480.1,-25097.17,-6483.23],5.58,4.52,2.43,'cdccdcm','cccccc')
  range(25136.11,6449.7,25101.56,6452.63,[
    [6450.84,6.05,4.12,2.91,'mcdm',honey,'attic','ccc'],
    [6451.95,6.18,4.53,2.43,'cdcc',rubble,'','ccc'],
    [6452.63,5.74,4.72,2.54,'dsc',honey,'','ss']
  ])
  house([-25089.5,-6458.42,-25079.42,-6465.39],5.42,4.23,2.15,'cdc','ccc')
  house([-25093.53,-6457.32,-25100.55,-6468.4],4.18,4.66,1.78,'cdds','ccc')
  // Turn at the fingerpost towards Chipping Norton.
  range(25048.37,6520.13,25051.8,6504.8,[
    [6504.8,5.7,4.46,2.37,'ccdcc',rubble,'attic','cccc',blue,'MASONS’ ARMS']
  ])
  house([-25061.14,-6472.03,-25049.64,-6471.44],7.34,4.47,2.37,'cdcc','ccc')
  house([-25029.85,-6475.22,-25034.11,-6483.89],5.3,4.49,2.48,'ccdc','ccc')
  house([-25023.97,-6474.25,-25027.31,-6484.92],5.3,4.75,2.53,'cds','ccc')
  house([-25021.12,-6475.46,-25013.55,-6477.52],5.19,4.32,2.28,'dc','cc')
  house([-25004.42,-6476.86,-24996.72,-6479.33],5.61,4.18,2.53,'cd','cc')
  house([-24996.07,-6468.08,-25002.81,-6466.91],13.2,4.35,2.72,'cd','cc')
  house([-25080.78,-6592.79,-25060.1,-6584.37],5.6,4.08,2.64,'ccdcdc','ccccc')
  house([-25034.96,-6598.26,-25030.55,-6607.24],4.79,4.31,2.37,'dc','cc')
  house([-25030.53,-6607.88,-25019.41,-6628.81],4.57,4.17,2.08,'ccdccdcd','cccccc')
  // The two arms below the village green.
  house([-25141.23,-6427.14,-25143.51,-6438.42],6.01,4.52,2.56,'ccdc','ccc')
  house([-25140.72,-6419.7,-25141.24,-6426.12],9.74,4.91,2.71,'cd','ss')
  house([-25147.18,-6418.95,-25158.44,-6416.23],5.44,4.13,2.44,'ccd','ccc')
  house([-25138.94,-6384.01,-25135.93,-6413.19],5.57,4.56,2.21,'cdccddccdc','cccccccc')
  house([-25124.53,-6404.37,-25130.72,-6387.53],6.07,4.52,2.63,'ccdcs','cccc')
  house([-25126.78,-6380.01,-25126.34,-6361.64],13.22,5.6,3.12,'sspss','sssss')
  house([-25154.29,-6349.12,-25145.93,-6356.93],5.63,4.24,2.43,'cdcc','ccc')
  house([-25171.12,-6330.97,-25178.82,-6326.33],5.11,4.37,2.21,'cd','cc')
  house([-25156.24,-6316.69,-25156.78,-6324.9],6.41,4.58,2.47,'dsc','cc')
  house([-25121.13,-6330.31,-25119.35,-6307.15],7.28,4.39,2.55,'cdccdcc','ccccc')
  house([-25125.42,-6294.33,-25125.91,-6307.26],7.65,4.77,2.91,'cdcc','ccc')
  house([-25130.07,-6282.79,-25139.59,-6290.28],5.54,4.15,2.51,'dcc','cc')
  for(const p of [
    [[-25110.07,-6397.11,-25100.87,-6396.73],5.26],
    [[-25096,-6399.52,-25086.98,-6398.08],4.73],
    [[-25095.91,-6363.82,-25094.59,-6350.03],4.51],
    [[-25067.02,-6220.64,-25084.23,-6224.79],6.22],
    [[-25079.04,-6224.28,-25076.06,-6236.95],4.21],
    [[-25068.86,-6240.52,-25072.93,-6221.98],4.02]
  ])barn(...p,3.1,2.05,stoneRoof)
}

// W.T. at the lane heads and G.P. where the road divides. The low
// stone troughs and timber fingerpost interpret the mapped symbols.
function roadside(){
  for(const [x,z,a] of [[-25135,-6449,-.093],[-25076,-6458,-.41],[-25058,-6559,1.82],[-25120,-6358,-.11]]){
    const f=run(x-Math.cos(a),z-Math.sin(a),x+Math.cos(a),z+Math.sin(a))
    f.box(0,.12,0,2.19,.86,1.07,rubble)
    f.box(0,.55,0,1.95,.071,.85,'#5b6d65')
    for(const k of sides){
      f.box(0,.602,k*.48,2.19,.21,.119,trim)
      f.box(k*1.035,.602,0,.119,.21,.89,trim)
    }
    f.obstacle(0,0,2.2,1.1)
  }
  const f=run(-25073,-6473,-25071,-6473.21)
  f.box(0,1.35,0,.152,3.31,.152,trim)
  f.ball(0,3.05,0,.139,.152,.139,trim)
  for(const [label,a,y] of [['BURFORD',pi,2.89],['CHIPPING NORTON',1.13,2.59],['SWINBROOK',0,2.29]]){
    const u=face(f,0,0,a)
    u.box(.801,y,0,1.53,.265,.083,trim)
    u.sign(label,.806,y,.051,1.429,.214,trim,iron)
    face(u,1.611,0,pi).sign(label,.806,y,.051,1.429,.214,trim,iron)
  }
}

function gardens(g){
  // Orchard symbols in 99 and 95 continue across the two sheet
  // patches. Keep the gap at the farm track south of the green.
  const orchard=[[-25125,-6568],[-25062,-6576],[-25066,-6494],[-25121,-6488]]
  const lower=[[-25086,-6454],[-25006,-6465],[-25010,-6356],[-25059,-6352]]
  parcel(orchard,pasture)
  parcel(lower,pasture)
  hedge([orchard[3],orchard[2],orchard[1],orchard[0]])
  hedge([lower[0],lower[1],lower[2],lower[3]])
  boundary([[-25184,-6509],[-25174,-6508],[-25170,-6500]],.89)
  boundary([[-25197,-6479],[-25195,-6452],[-25192,-6432]],1.04)
  boundary([[-25216,-6458],[-25215,-6437],[-25214,-6426],[-25175,-6437]],.85)
  boundary([[-25141,-6481],[-25127,-6485],[-25122,-6486],[-25109,-6487]],.9)
  hedge([[-25101,-6459],[-25105,-6468],[-25112,-6477]])
  hedge([[-25217,-6416],[-25210,-6396],[-25205,-6379],[-25196,-6373],[-25148,-6371]])
  hedge([[-25111,-6360],[-25110,-6333],[-25068,-6326],[-25071,-6367],[-25076,-6392]])
  parcel([[-25124,-6442],[-25113,-6443],[-25123,-6431]],lawn)
  parcel([[-25112,-6399],[-25078,-6396],[-25075,-6354],[-25109,-6362]],gravel)
  path([[-25089,-6394],[-25075,-6390],[-25058,-6383],[-25063,-6341],[-25070,-6244]],2.47)
  path([[-25129,-6399],[-25118,-6402],[-25108,-6400],[-25089,-6394]],2.03)
  for(const [x,z] of [
    [-25118,-6563],[-25102,-6566],[-25083,-6569],[-25067,-6572],[-25118,-6547],
    [-25082,-6551],[-25069,-6553],[-25062,-6537],[-25065,-6519],[-25115,-6514],
    [-25097,-6516],[-25079,-6519],[-25097,-6500],[-25079,-6501],[-25087,-6449],
    [-25050,-6453],[-25032,-6455],[-25017,-6458],[-25078,-6432],[-25061,-6435],
    [-25045,-6439],[-25028,-6441],[-25013,-6443],[-25074,-6415],[-25055,-6418],
    [-25038,-6421],[-25023,-6423],[-25009,-6425],[-25066,-6399],[-25052,-6402],
    [-25037,-6405],[-25019,-6407],[-25062,-6384],[-25036,-6386],[-25015,-6389],
    [-25052,-6370],[-25039,-6371],[-25019,-6373],[-25047,-6354],[-25036,-6356],
    [-25024,-6358],[-25308,-6366],[-25317,-6353],[-25303,-6352],[-25316,-6331],
    [-25303,-6328],[-25318,-6315],[-25301,-6313],[-25449,-6328],[-25432,-6339],
    [-25436,-6317],[-25438,-6304],[-25457,-6302]
  ])broadleaf(g,x,z,5.14+1.32*Math.sin(x+z),true)
}

export function fulbrook(g){
  stJames(g)
  chapelAndSchool()
  hill()
  village()
  roadside()
  gardens(g)
}
