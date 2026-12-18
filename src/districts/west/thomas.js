import {Group} from 'three'
import {workshop} from '../../core/scene.js'
import {world} from '../../survey/southRoads.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {run,face,pitch,wall,opening,arch,sash,stack,door,passage,pediment,slate,brick,cream,iron,stone,pi,sides} from '../central/highSouthStone.js'
import {light} from '../north/magdalen.js'
import {frontage} from '../george/georgeSE.js'
import {range,works,terrace,dormer} from './thomasFabric.js'
import {lion} from './lion.js'
import {parkEndSouth} from './parkEndSouth.js'

// St Thomas the Martyr: OS 25-inch sheet, 1 m EA DSM minus DTM and
// HE 1047122. The 1846 aisle precedes the 1898 vestry, omitted here.
function churchyard(s){
  const church=new Group()
  church.position.y=surveyPoint(...world(-400,349))[2]
  const fixed=workshop(church,true,{architecture:true})
  const {box,beam}=fixed
  const rubble='#b3a284',stone='#bdac8f',chalk='#dfceb2',iron='#302f2b',glass='#384247',lead='#5a5d60'
  function mass(x,z,w,d,h,col=rubble){
    box(x,h/2-.42,z,w,h+.84,d,col)
    s.block(x,z,w,d)
  }
  function range(x,z,w,d,h,r,ns=false){
    mass(x,z,w,d,h)
    const span=ns?w:d,len=ns?d:w,a=ns?Math.PI/2:0
    fixed.gable(x,h,z,len,r,span,rubble,a)
    for(const k of [-1,1]){
      box(x+(ns?k*span/4:0),h+r/2,z+(ns?0:k*span/4),len+.24,.17,Math.hypot(r,span/2)+.29,lead,a,0,k*Math.atan2(r,span/2))
    }
    box(x,h+r,z,len+.32,.19,.23,stone,a)
    box(x,.38,z,w+.37,.84,d+.32,stone)
    box(x,h-.14,z,w+.29,.18,d+.24,chalk)
  }
  // Tower, nave, aisle, south porch and east wall share the same rigid datum.
  range(-401.75,349.35,24.5,8,6.96,3.74)
  range(-401.75,342.92,24.5,4.94,6.64,2.22)
  range(-384.75,349.79,9.5,7.12,5.68,2.82)
  range(-399.56,354.38,5.1,2.25,3.49,1.64,true)
  box(-399.56,1.35,355.55,2.02,2.71,.16,'#594230')
  for(let j=-4;j<=4;j++)box(-399.56+.21*j,1.34,355.65,.018,2.65,.046,iron)
  for(let k of [-1,1]){
    box(-399.56+k*1.08,1.42,355.62,.19,2.86,.27,chalk)
    box(-399.56,1.41+k*.85,355.69,1.94,.084,.06,iron)
  }
  box(-399.56,2.85,355.58,2.68,.27,.41,chalk)
  for(const [start,end,z,h,count] of [[-414,-389.5,340.45,6.64,5],[-414,-389.5,353.35,6.96,5],[-389.5,-380,353.35,5.68,2],[-389.5,-380,346.23,5.68,2]]){
    const k=z>349?1:-1
    for(let j=0;j<count;j++){
      const u=start+(j+.5)*(end-start)/count
      if(z>349&&Math.abs(u+399.56)<3.66)continue
      const pier=u-(end-start)/count/2+.21
      mass(pier,z,.59,1.25,h-.64,stone)
      box(pier,h-.61,z,.76,.18,1.43,chalk,0,0,k*.34)
      for(const a of [-1,0,1]){
        const v=u+a*.61,y=h-1.37-.41*Math.abs(a)
        box(v,y-1.28,z,.5,2.56,.15,glass)
        for(const e of [-1,1]){
          beam(v,y+.46,z+k*.1,v+.31*e,y,z+k*.1,.105,chalk)
          box(v+.29*e,y-1.28,z+k*.09,.083,2.58,.14,chalk)
        }
        box(v,y-1.56,z+k*.103,.54,.045,.05,iron)
      }
      box(u,h-4.46,z,2.07,.14,.43,stone)
    }
  }
  // Three lancets look directly down St Thomas's Street.
  for(const i of [-1,0,1]){
    const z=349.79+i*.98,h=5.67-Math.abs(i)*.57
    box(-379.94,(h+1.54)/2,z,.19,h-1.54,.81,glass)
    for(const k of [-1,1]){
      beam(-379.82,h+.62,z,-379.82,h,z+k*.45,.13,chalk)
      box(-379.82,(h+1.54)/2,z+k*.45,.21,h-1.54,.13,chalk)
      box(-379.8,3.1,z+.16*k,.05,3.11,.046,iron)
    }
    for(let j=0;j<5;j++)box(-379.8,1.88+j*.58,z,.06,.04,.82,iron)
  }
  box(-379.87,1.46,349.79,.61,.2,3.34,chalk)
  for(const k of [-1,1]){
    beam(-379.81,8.49,349.79,-379.81,5.66,349.79+k*3.59,.28,chalk)
    mass(-379.82,349.79+k*3.19,1.4,.69,5.13,stone)
  }
  mass(-417,348.53,6,6.4,14.82)
  for(const y of [1,5.69,10.12,14.52])box(-417,y,348.53,6.47,.22,6.87,chalk)
  for(const k of [-1,1]){
    for(let j=-2;j<=2;j++){
      box(-417+j*1.24,15.14,348.53+k*3,.68,.64,.44,stone)
      box(-417+k*2.8,15.14,348.53+j*1.34,.44,.64,.69,stone)
    }
    for(const a of [-1,1]){
      mass(-417+a*2.84,348.53+k*3.1,.85,.88,10,stone)
      box(-417+a*.53,12.27,348.53+k*3.2,.81,2.52,.14,iron)
      box(-417+k*3,12.27,348.53+a*.53,.14,2.52,.81,iron)
      for(let j=0;j<11;j++){
        box(-417+a*.53,11.08+j*.215,348.53+k*3.29,.84,.069,.12,lead)
        box(-417+k*3.09,11.08+j*.215,348.53+a*.53,.12,.069,.84,lead)
      }
    }
  }
  fixed.finish()
  church.traverse(o=>{o.userData.level=true;o.userData.surveyed=true})
  s.add(church)

  // Follow the boundary beside the vicarage, the convent and the malt
  // house. Two paths enter through the break at the head of the street.
  function wall(x,z,X,Z){
    const a=Math.atan2(X-x,Z-z),len=Math.hypot(X-x,Z-z),n=Math.ceil(len/2)
    s.box((x+X)/2,.49,(z+Z)/2,.42,1.17,len,stone,a)
    s.box((x+X)/2,1.11,(z+Z)/2,.54,.13,len+.06,chalk,a)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      s.block(x+(X-x)*t,z+(Z-z)*t,.42+Math.abs(X-x)/n,.42+Math.abs(Z-z)/n,false)
    }
  }
  const outline=[[-360.24,348.54],[-361.8,324.4],[-431.2,327.1],[-428.2,380.65],[-380.4,380.65],[-380.4,374.1],[-372.5,374.1],[-370.5,354.44],[-360.66,354.44]]
  for(let j=1;j<outline.length;j++)wall(...outline[j-1],...outline[j])
  for(const [x,z] of [outline[0],outline.at(-1)]){
    s.box(x,.88,z,.85,1.86,.86,stone)
    s.ball(x,1.99,z,.32,.32,.32,stone)
    s.block(x,z,.85,.86,false)
  }
  for(const [x,z,w,d] of [[-396.3,332.7,68,10.8],[-404.1,369.6,47.2,21.7],[-376.5,366.1,7.72,15.54],[-375.96,348,6.51,7.18]])
    s.box(x,.003,z,w,.055,d,'#7c8258')
  for(let i=0;i<35;i++){
    const x=-421+i%9*4.68,z=i<9?334.9:357.9+Math.floor(i/9)*5.36
    const h=1.1+i%3*.17
    s.box(x,h/2,z,.19,h,.83,stone)
    s.ball(x,h,z,.1,.29,.41,stone)
    s.box(x+.87,.13,z,1.8,.25,.84,rubble)
    s.block(x+.85,z,1.91,.84,false)
  }
  for(const [x,z,height] of [[-367,336,12],[-423,365,14],[-391,377,10],[-375,362,11],[-412,331,9]])tree(s,x,z,height,1897)
}

// Oxford Heritage Walks IV pp 4–6, 24–27. Use the 1898–1900 1:500
// extract (8 Hollybush Row heritage assessment p 7) for the court before
// Staircase 5, the mission hall, South Court and the convent. Building
// heights checked against 1 m EA DSM/DTM along Woodbine Place and the Hamel.
function tenements(f,d,n,floors){
  const h=floors*3.08,w=f.w,col='#9d4935',buff='#d5b074'
  const back=range(f,d,h,3.31,col)
  for(const side of [f,back]){
    for(let j=0;j<floors;j++){
      const y=j*3.08
      for(const dy of [.62,2.44,2.69])side.box(0,y+dy,.04,w,.126,.114,buff)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        if(i===Math.floor(n/2)||(n>12&&i%6===1)){
          side.box(x,y+1.33,.11,2.35,2.75,.142,'#2d2622')
          for(let m=0;m<7;m++)side.box(x-.78+m*.26,y+.17+m*.227,.201,.32,.19,.084,'#786458')
          for(const k of sides)side.box(x+k*1.23,y+1.52,.165,.29,3.06,.41,col)
          arch(side,x,y+2.44,1.21,.39,.192,.204,buff)
          if(j){
            for(let m=-5;m<=5;m++)side.box(x+m*.198,y+.47,.264,.039,.91,.07,iron)
            side.box(x,y+.94,.263,2.37,.084,.111,iron)
          }
        }else{
          sash(side,x,y+1.56,1.24,1.59,2)
          arch(side,x,y+2.42,.706,.217,.157,.148,buff)
        }
      }
    }
    for(let i=0;i<w/.49;i++)side.box(.29-w/2+i*.49,h-.28,.101,.223,.21,.28,buff)
  }
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(let j=0;j<floors;j++){
      for(const a of sides)sash(end,a*1.71,1.6+j*3.08,1.17,1.57,2)
      end.box(0,.62+j*3.08,.04,d,.144,.134,buff)
    }
    opening(end,0,h+.85,1.06,1.19,2)
  }
  for(let i=1;i<n;i+=3)stack(f,w*(i/n-.5),h+3.32,-d/2,4,col)
}

function woodbine(){
  tenements(run(-259,419,-228,413.14),8.4,11,3)
  tenements(run(-227.43,404.8,-227,385.2),8.3,7,3)
  tenements(run(-227,385.4,-264,392.24),7.74,13,3)
  for(const z of [395,401]){
    const f=site(0,0,-249,z,-.165)
    for(const k of sides)f.box(8*k,1.13,0,.092,2.43,.09,'#754e2f')
    f.box(0,2.14,0,16,.037,.035,iron)
    for(let i=0;i<8;i++){
      const x=-6.95+i*1.71,col=i%3?'#d3c9b5':'#98989a'
      f.box(x,1.65,.05,1.43,.97,.046,col,0,0,.115)
      f.box(x,1.96,-.039,1.43,.37,.048,col,0,0,-.195)
    }
  }
  terrace(-217.89,384.1,-218,414.78,7,8.53,5.84,'#9e4933',{attics:true,yard:12})
  terrace(-312,368,-310.61,410.82,9,7.66,5.85,'#9d5842',{yard:7})
  terrace(-277.2,399,-283.4,371.2,6,7.54,5.96,'#ac5940',{bays:true,yard:5})
  terrace(-311,433,-269.69,423.7,9,7.64,6.12,'#8d4b38',{attics:true})
  terrace(-285.06,351.72,-314.44,354.9,6,8.51,6.46,brick,{bays:true})
  const creche=run(-283.42,370.98,-284.34,360.21)
  range(creche,8.91,6.46,3.25,brick,'#844936',2)
  for(const k of sides){
    opening(creche,k*2.62,1.84,3.23,1.81,4)
    opening(creche,k*2.62,5.12,2.41,1.59)
    opening(creche,k*2.62,7.44,1.24,1.36,2)
  }
  door(creche,0,1.28,2.51)
  creche.sign('OXFORD  CRÈCHE   &   INVALID  KITCHEN',0,3.47,.18,9.53,.53,'#824433',cream)
  // Hoole's four-storey New Buildings and the GWR stables across the lane.
  tenements(run(-314.21,445.52,-362.04,455.24),10.32,17,4)
  works(-309,473,-355,482,10.96,4.43,11,'#98583b',true)
  works(-352.18,465.03,-350.05,476.21,6.86,4.24,3)
  // Temporary iron church reused as the miniature rifle range in 1908.
  const rifle=run(-270,435.8,-300,442.5)
  range(rifle,8.45,3.61,3.64,'#858079','#625e5b')
  for(let i=-14;i<=14;i++)rifle.box(i,1.83,.063,.073,3.56,.093,'#615c57')
  for(let i=-2;i<=2;i++)opening(rifle,5.57*i,2.26,1.51,1.63,3)
}

function fence(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,.07,0,f.w,.6,.37,stone)
  f.block(0,0,f.w,.35,false)
  for(const y of [.42,1.46])f.box(0,y,0,f.w,.076,.11,iron)
  for(let i=0;i<f.w/.191;i++){
    const x=i*.191-f.w/2
    f.box(x,.96,0,.041,1.33,.041,iron)
    if(i%5===0){
      f.cyl(x,1.61,0,.017,.091,.31,iron,5)
      for(const k of sides)f.beam(x,1.18,0,x+k*.38,1.48,0,.041,iron)
    }
  }
}

function school(){
  // Robson's 1904 school, City Engineer's Plan 497 NS. The entrances and
  // playground railings are recorded, the roof ventilators are inferred.
  const f=run(-231,433,-257,438.47)
  range(f,14.4,5.47,4.27,'#a85840','#804a39')
  for(const i of [-1,0,1])opening(f,i*3.36,2.88,2.78,3.77,4,2)
  for(const k of sides){
    const g=face(f,k*9.68,2.84)
    g.w=7.72
    range(g,21.19,5.69,3.86,'#aa563a','#754735',1)
    door(g,0,1.92,2.64,'#2d4240')
    arch(g,0,2.68,1.22,1.19,.23,.236)
    g.sign(k===1?'BOYS':'GIRLS',0,3.33,.174,1.62,.52,cream,iron)
    for(const j of sides){
      opening(g,j*2.42,2.22,1.17,2.83,2,2)
      g.beam(0,9.58,.22,j*3.88,5.67,.22,.242,cream)
      g.box(j*3.51,2.69,.133,.39,5.73,.43,cream)
    }
    opening(g,0,6.01,2.31,1.82,3)
    const side=face(g,k*3.86,-10.6,k*pi/2)
    for(let i=-2;i<=2;i++)opening(side,i*3.94,2.86,2.93,3.61,4,2)
    g.cyl(0,10.07,-6.4,.73,.73,1.25,iron,8)
    for(let i=0;i<5;i++)g.cyl(0,9.69+i*.2,-6.4,.78,.78,.071,cream,8)
    g.cyl(0,11.28,-6.4,.04,1.15,1.46,slate,8)
    g.ball(0,12.1,-6.4,.152,.24,.152,cream)
  }
  works(-253,464,-230,459.48,7.33,4.55,5)
  fence(-262,433.05,-255.2,431.63)
  fence(-252.3,431,-236.65,427.77)
  fence(-233.45,427.1,-226.7,425.7)
  fence(-226.7,425.7,-219.86,459.9)
}

function parish(s){
  // Rolfe's L-plan vicarage (1893, OHC 2061 OS), parish hall, former
  // schools and Community of St Thomas. Lost convent elevations conjectural.
  const vicar=run(-398,312.6,-375,311.24)
  range(vicar,8.55,7.01,4.44,'#9b4733','#884231')
  const cross=run(-384.6,313.5,-375.22,313)
  range(cross,18.53,7.84,5.12,'#a44f33','#85412e',1)
  for(const x of [-8.7,-4.4,.02]){
    opening(vicar,x,1.86,2.53,1.86,3)
    opening(vicar,x,5.04,2.12,1.67,3)
    dormer(vicar,x,7.01,4.44,8.55)
  }
  for(const y of [1.91,5.24])opening(cross,0,y,4.58,2.19,5)
  opening(cross,0,9.07,2.27,2.11)
  stack(cross,0,13,-11.26,5,brick)
  stack(vicar,-8.7,11.58,-4.3,4,brick)
  const side=face(cross,cross.w/2,-9.26,pi/2)
  for(let i=-2;i<=2;i++){
    if(i)opening(side,3.55*i,1.84,1.86,1.93)
    else door(side,0,1.59,2.86)
    opening(side,3.55*i,5.35,1.85,1.91)
  }
  const hall=run(-353.83,306.19,-335.33,305.2)
  range(hall,6.73,5.43,3.49,brick)
  for(let i=-2;i<=2;i++)light(hall,i*3.37,1.3,1.99,2.6,3)
  const girls=run(-347.04,339.13,-333.74,338.45)
  range(girls,19.5,7.23,3.35,stone,slate,1,'rubble')
  for(const k of sides){
    for(const y of [1.81,5.12])opening(girls,k*3.94,y,3.24,2.13,4)
    const end=face(girls,k*girls.w/2,-9.75,k*pi/2)
    for(let i=-2;i<=2;i++)for(const y of [1.83,5.23])opening(end,i*3.65,y,2.21,2.09)
  }
  door(girls,0)
  light(girls,0,4.53,2.03,3,3)
  fence(-356,346.6,-343.8,345.9)
  fence(-341.1,345.72,-328.1,344.86)
  tree(s,-352,339,14,1897)
  const coombe=run(-361.54,356.12,-370.95,355.89)
  range(coombe,7.03,5.94,3.94,'#a09075','#756858',0,'rubble')
  for(const k of sides){
    for(const y of [1.54,4.52])opening(coombe,k*2.98,y,1.87,1.6)
    dormer(coombe,k*2.64,5.94,3.94,7.03,stone)
  }
  door(coombe,0,1.17,2.36)
  pediment(coombe,0,2.63,1.81,.61)
  coombe.sign('1702',0,4.52,.141,1.32,.91,cream,iron)
  const boys=run(-369.7,364,-369.7,379.2)
  range(boys,8.62,4.96,3.9,stone,slate,0,'rubble')
  for(let i=-1;i<=1;i++)light(boys,i*4.59,1.18,2.61,2.49,3)
  const gate=run(-355.4,357.23,-361.5,357.18)
  passage(gate,1.1,4.26,1.47,2.16,1.74,brick)
  pitch(face(gate,0,-.55,pi/2),0,4.26,0,1.58,6.44,2.11,'#874531',brick)
  gate.box(0,6.49,-.55,.164,1.7,.18,cream)
  gate.box(0,6.87,-.55,.97,.177,.18,cream)
  const convent=run(-324.3,355.5,-355.42,357.24)
  range(convent,11.17,8.83,4.12,'#a67455')
  for(let i=-4;i<=4;i++){
    if(!i)door(convent,0,1.43,2.79)
    else opening(convent,i*3.32,1.61,1.67,1.93,2)
    for(const y of [4.69,7.32])opening(convent,i*3.32,y,1.42,1.59,2)
    if(i%2===0)dormer(convent,i*3.32,8.83,4.12,11.17)
    else stack(convent,i*3.32,12.88,-5.6,3,brick)
  }
  terrace(-324.07,393.4,-324.33,366.34,5,8.29,8.72,'#a67455',{attics:true})
  terrace(-345.2,369.53,-345.15,394.57,5,7.33,7.23,'#995540')
  terrace(-355.11,400,-332.3,399.12,4,7.08,7.12,'#aa7358')
  const chapel=run(-344.72,415.84,-324,414.88)
  range(chapel,8.38,6.96,5.54,stone,slate,0,'rubble')
  for(let i=-2;i<=2;i++)light(chapel,i*3.98,1.47,2.17,3.57,3)
  const transept=run(-345.1,419,-335.76,418.67)
  range(transept,16.88,7.07,5.68,stone,slate,1,'rubble')
  light(transept,0,2.04,4.14,4.62,4)
  terrace(-343.42,438.69,-323.75,435.26,4,6.76,6.93,'#955442')
  tree(s,-350.56,429.7,13,1897)
  wall(-357.6,395.7,-356,440.54,1.93)
  wall(-356,440.54,-343.4,438.69,1.91)
  wall(-322.84,355.13,-322.12,435.71,1.75)
  // Simonds' depot and the return to the south of Hanley's malthouse.
  works(-412.54,449.83,-418.09,408.48,9.93,7.16,9)
  works(-386.8,417.36,-404.2,418.34,11.98,8.33,4)
  const depot=run(-406.7,446.94,-408.99,424.18)
  range(depot,4.35,4.09,1.23,brick)
  for(let i=-2;i<=2;i++)opening(depot,i*4.45,2.22,2.18,1.72)
  depot.sign('SIMONDS',0,3.51,.172,7.24,.67,'#50332b',cream)
  works(-385,410,-380.8,442.4,6.51,6.68,7)
  works(-374,413,-373.48,438.74,6.43,4.64,5)
  wall(-411.84,450.34,-403.6,448.79,2.14,brick)
  wall(-396.51,447.62,-363.11,441.34,2.14,brick)
}

function street(){
  // St Thomas Street before the Chequers rebuild. The divisions within
  // the old bakehouse and the eastward run of cottages are interpretive.
  const pub=run(-317.49,343.31,-307.9,342.31)
  range(pub,9.3,6.69,3.04,'#af9371')
  frontage(pub,[-4.76,0],[4.76,0]).shop('THE  CHEQUERS','grocer','#294034',0)
  for(let i=-1;i<=1;i++)sash(pub,i*2.91,5.07,1.54,1.78)
  stack(pub,-3.97,9.75,-4.65,3,brick)
  terrace(-307.9,342.31,-290.7,340.41,4,9.29,5.79,'#ae744e')
  terrace(-290.7,340.41,-269,338.64,5,7,6.12,'#ae8966',{attics:true})
  const bakery=run(-268.97,338.62,-247.39,339.28)
  range(bakery,10.33,7.12,3.22,'#9e5b3f',slate,3)
  frontage(bakery,[-10.65,0],[-.05,0]).shop('COOPER  &  BOFFIN','baker','#533324',1.9,true)
  for(const x of [2.76,7.83])opening(bakery,x,1.76,3.47,1.88,4)
  for(let i=-3;i<=3;i++)sash(bakery,i*2.96,5.3,1.6,1.87)
  for(let i=-1;i<=1;i++)opening(bakery,i*7.2,8.19,1.62,1.31,2)
  works(-257.6,328,-257.6,310,6,6.59,5,'#a86348',true)
  works(-247.51,309.96,-265.9,309.58,5.9,6.46,4)
  terrace(-246,339.49,-239.49,340.08,1,14,6.27,'#b8916d')
  terrace(-248.72,349.97,-259.44,350.03,2,9.07,6.41,'#a25e43',{bays:true,yard:7})
  terrace(-265.53,350.08,-275.81,350.16,2,9.07,6.41,'#a25e43',{bays:true,yard:7})
  const shop=run(-259.44,350.03,-265.53,350.08)
  range(shop,9.07,6.41,3.08,'#a25e43')
  door(shop,0,1.04,2.51,'#314237')
  for(const k of sides){
    sash(shop,k*1.82,1.68,1.75,2.06,3)
    sash(shop,k*1.43,4.95,1.34,1.64,2)
  }
  shop.sign('BUTT',0,3.23,.214,5.73,.53,'#314237',cream)
  const mission=run(-239.28,350.56,-246.91,349.94)
  range(mission,14,5.09,4.14,brick,slate,1)
  door(mission,0,1.56,2.51)
  light(mission,0,3.77,2.57,2.31,3)
  for(const k of sides){
    light(mission,k*2.53,1.19,1.09,2.39,2)
    mission.beam(k*3.99,5.04,.16,0,9.33,.16,.216,cream)
  }
  mission.sign('BAPTIST  MISSION',0,3.17,.29,3.64,.5,cream,iron)
  terrace(-213.58,359.39,-239.24,350.69,5,8.47,5.72,'#a57856',{yard:4.7})
  terrace(-327.97,255.42,-324.71,282.24,6,9.77,6.29,'#b48f70',{attics:true})
  terrace(-324.37,283.54,-322.76,293.79,2,9.36,6.72,'#985638')
  const albion=run(-322.67,294,-320.91,303.78)
  range(albion,11.47,7.26,3.03,brick,'#844230',2)
  frontage(albion,[-4.85,0],[4.85,0]).shop('THE   ALBION','grocer','#562d2d',.17)
  for(const k of sides){
    opening(albion,k*2.47,5.36,2.99,1.88,4)
    opening(albion,k*2.47,8,1.18,1.29,2)
    stack(albion,k*2.47,10.29,-8.43,3,brick)
  }
  terrace(-319.58,307.48,-317.41,333.92,6,8.03,5.67,'#b49373')
  terrace(-309.77,311.31,-293.86,310.64,4,6.21,5.32,brick)
  terrace(-307.88,331.69,-291.46,330,4,6.82,5.44,'#b5805d')
}

export function thomas(s){
  churchyard(s)
  parish(s)
  woodbine()
  school()
  street()
  lion(s)
  parkEndSouth()
  for(const [a,b,h] of [[-219,316,13],[-205,301,10],[-191,301,9],[-197,330,12],[-262,378,8],
    [-367,320,10],[-348,314,9],[-357,300,8],[-359,422,9],[-242,396,7]])tree(s,a,b,h,1897)
  for(const [x,z] of [[-145,355],[-170,359.5],[-195,363.8],[-223,347.74],[-248,340.51],[-282,341.46],
    [-310,353.4],[-344,346.8],[-320,389],[-264.46,412],[-271,426.8],[-218.62,398]]){
    const f=site(0,0,x,z)
    f.cyl(0,1.87,0,.065,.12,3.74,iron,7)
    f.cyl(0,.41,0,.15,.21,.82,iron)
    f.cyl(0,4.06,0,.34,.18,.65,{gas:'#ece1bf'},4)
    f.cyl(0,4.5,0,.06,.45,.28,iron,4)
    for(const a of sides)for(const b of sides)f.beam(a*.13,3.73,b*.13,a*.25,4.38,b*.25,.042,iron)
    f.ball(0,4.74,0,.077,.13,.077,iron)
    f.block(0,0,.25,.25,false)
  }
}
