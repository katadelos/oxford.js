import * as T from 'three'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {bridge,bridgeLength} from '../../survey/botanicSurvey.js'
import {run,face,shell,stack,sash,door,opening,wall,arch,pitch,trim,slate,brick,cream,iron,gilt,sides,pi} from '../central/highSouthStone.js'
import {churchyard} from '../../survey/plainSurvey.js'
import {shop,premises} from './plainEast.js'

// North side of St Clement's. OS Town Plan and 25-inch revisions, checked
// against the 1890 view from the tower and the two bridge-end postcards
// (Donald Insall, Waynflete, plates 2.20–26). Trades follow Kelly's 1895,
// pp.222–3. Colours, advertising and the smaller yard buildings are inferred.
export const plainViews=[
  ['The Plain',...bridge(bridgeLength-9,1.07),128,1.7,3.7],
  ['St Clement’s Street',1247.62,502.41,76,1.7,5.2],
  ['Old St Clement’s churchyard',1296.32,534.11,309,1.7,2.4],
  ['The Half Moon',1309.95,506.94,25,1.7,12],
  ['Victoria Coffee House',1517.05,486.23,12,1.69,13],
  ['The Plain from above',1186.61,438.72,128,111,-38],
  ['The Plain plan',1348,577,0,555,-89.94]
]
const pale='#e3d6bd',lime='#d5c4a9',wash='#cdb291',straw='#c7a372',tile='#824739'
const green='#203e30',ink='#302b29',red='#78352a',blue='#2d4052',stock='#a67554'
function oldBurialGround(s){
  // There is no longer a parish church here. The iron enclosure and large
  // trees remain, before the Jubilee fountain or South African War memorial.
  for(let i=0;i<churchyard.length;i++){
    const p=churchyard[i],q=churchyard[(i+1)%churchyard.length]
    const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2.37)
    const at=j=>p.map((v,k)=>v+(q[k]-v)*j/n)
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1)),w=f.w
      f.box(0,-.13,0,w+.025,.651,.361,'#a18d6f')
      f.box(0,.21,0,w+.034,.106,.416,trim)
      f.obstacle(0,0,w,.34)
      for(const y of [.386,1.141])f.box(0,y,0,w+.032,.055,.052,iron)
      f.cyl(-w/2,.792,0,.057,.071,1.16,iron)
      f.ball(-w/2,1.41,0,.082,.082,.082,iron)
      const m=Math.ceil(w/.164)
      for(let k=1;k<m;k++){
        const x=w*(k/m-.5)
        f.box(x,.761,0,.025,.995,.025,iron)
        f.cyl(x,1.285,0,0,.045,.106,iron,5)
      }
    }
  }
  for(const [x,z,h] of [[1265.67,513.6,14.88],[1271.08,520.92,12.14],[1277.98,512.98,15.74],[1284.41,525.52,13.81],[1288.21,515.7,11.37]])
    tree(s,...world(x,z),h)
  for(const [x,z,h] of [[1265,517,.83],[1268,511,1.16],[1274,517,.84],[1274,523,.93],[1278,523,1.13],[1282,516,.94],[1283,520,1.25],[1286,511.7,.92],[1288,521,.79]]){
    const f=site(0,0,x,z,1.696)
    f.box(0,h*.5-.13,0,.67,h+.26,.132,'#988b74')
    f.cyl(0,h,0,.331,.331,.128,'#988b74',14,0,pi/2)
    f.box(0,.05,0,.83,.245,.348,trim)
    f.obstacle(0,0,.78,.24)
  }
}

function awning(f,w,colour){
  const count=Math.ceil(w/.43)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5),c=j%2?colour:cream
    f.box(x,2.797,1.194,w/count+.009,.047,1.917,c,0,0,.335)
    f.box(x,2.397,2.097,w/count+.004,.17,.057,c)
  }
  for(const k of sides)f.beam(k*w*.484,1.83,.36,k*w*.484,2.456,2.099,.043,iron)
}

// The post-war Waynflete site. The continuous cornice turns with the
// bridge approach. Each lot steps independently down towards the Cherwell.
function bend(){
  const points=[[1233.8,473.28],[1237.42,475.42],[1242.51,478.55],[1247.12,481.32],
    [1250.19,483.21],[1255.08,486.19],[1259.18,488.26],[1267.01,490.48]]
  const names=['','EAGLETON','E. PETTY','M. BOUGH','W. H. REMBRIDGE','J. CASTLE','EAGLESTON & SON']
  const uses=['cloth','cloth','iron','cloth','music','boots','iron']
  for(let i=0;i<7;i++){
    const f=run(...points[i],...points[i+1]),w=f.w,d=i===0?13.75:i===1?10.24:8.59
    const h=9.138,r=1.715
    const rear=shell(f,d,h,r,i===6?wash:i%3?pale:lime)
    shop(f,names[i],uses[i],[green,red,blue,green,ink,green,ink][i],i%2?1:-1)
    const bays=i===6?3:w>4.45?2:1
    for(let j=0;j<bays;j++){
      const x=w*((j+.5)/bays-.5)
      if(i!==6)sash(f,x,4.826,i===1&&j?1.664:1.202,1.913)
      sash(f,x,7.662,1.15,1.564)
      for(const y of [1.61,4.568,7.478])sash(rear,x,y,1.061,1.454)
    }
    if(i===6){
      opening(f,0,4.622,w-.721,1.87,7,1,ink)
      f.sign('IRONMONGERS',0,4.741,.281,w-.97,.496,ink,cream)
      f.sign('EAGLESTON & SON',0,h+.434,.031,w-.793,.697,ink,cream)
      for(const k of sides)f.box(k*w*.361,h+.41,0,.082,1.025,.092,iron)
    }
    f.box(0,8.984,.175,w+.071,.225,.346,cream)
    for(let j=0;j<w/.324;j++)f.box(j*.324-w/2+.118,8.79,.13,.113,.168,.264,cream)
    if(i%2===0)stack(f,w/2-.43,h+r-.156,-d/2,4,brick)
    if(!i){
      const end=face(f,-w/2,-d/2,-pi/2)
      for(const x of [-4.4,-1.38,1.63,4.41])for(const y of [1.904,4.826,7.662])sash(end,x,y,1.166,1.66)
    }
  }
  // No. 9 was backed by No. 10. The long hipped return faces the river.
  const grocer=premises(points.at(-1),[1274.43,491.63],10.57,8.724,2.01,pale,3,'J. CHAMBERLAIN','fruit',green)
  awning(grocer,grocer.w-.051,'#e0d4b9')
  const wing=face(grocer,0,-10.49)
  wing.box(0,2.661,-6.281,5.103,7.108,12.562,lime)
  wing.block(0,-6.281,5.103,12.562)
  const l=[-2.681,6.215,.12],r=[2.681,6.215,.12],L=[-2.681,6.215,-12.71],R=[2.681,6.215,-12.71]
  const u=[0,8.219,.12],v=[0,8.219,-10.029]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([l,u,v,l,v,L,r,R,v,r,v,u,L,v,R].flat(),3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.receiveShadow=roof.castShadow=true
  wing.add(roof)
  const river=face(wing,0,-12.562,pi)
  door(river,0,1.064,2.2,green)
  for(const k of sides){
    sash(river,k*1.193,4.514,1.07,1.581)
    const side=face(wing,k*2.55,-6.28,k*pi/2)
    for(const x of [-4.312,0,4.312])for(const y of [1.632,4.547])sash(side,x,y,1.09,1.504)
  }
  premises([1274.43,491.63],[1279.45,492.62],8.975,8.29,2.143,lime,2,'J. H. BRYAN','boots',ink,'band',1)
  const baker=premises([1279.45,492.62],[1287.59,493.934],9.07,8.107,2.09,pale,2,'T. BOND  ·  BAKER','bread',blue)
  for(const k of sides){
    const bay=face(baker,k*2.02,.413)
    bay.box(0,4.801,-.107,2.316,2.65,.692,cream)
    opening(face(bay,0,.236),0,4.809,1.929,1.912,3,1)
    bay.box(0,6.148,-.109,2.643,.173,1.04,slate)
    for(const j of sides)bay.beam(j*.865,3.125,-.353,j*.865,3.499,.31,.134,trim)
  }
  premises([1287.59,493.934],[1293.24,494.812],8.37,6.828,2.463,lime,2,'PUTMAN & CO.','iron',green,'dormer')
  premises([1293.24,494.812],[1299.92,495.64],8.55,9.715,2.83,brick,2,'W. J. FREEBORN','',red,'gable',1)
  premises([1299.92,495.64],[1305.88,496.67],8.51,9.781,2.99,brick,2,'E. UNDERHILL','fruit',green,'gable')
  premises([1305.88,496.67],[1310.85,497.78],7.92,7.92,2.439,stock,2,'R. J. GRUBB','bread',blue)
  const pub=premises([1310.85,497.78],[1316.67,498.76],7.31,7.943,2.22,pale,2,'THE HALF MOON','beer',ink,'band',1)
  pub.box(-2.449,4.384,.871,.084,.108,1.74,iron)
  pub.beam(-2.449,3.548,0,-2.449,4.384,1.214,.071,iron)
  pub.box(-2.449,3.681,1.258,.112,1.152,.953,ink)
  for(const [r,z,c] of [[.384,1.257,gilt],[.32,1.388,ink]])pub.cyl(-2.449,3.7,z,r,r,.136,c,23,pi/2)
  premises([1316.67,498.76],[1320.97,499.406],6.823,7.682,2.373,wash,1,'H. PORTER','',red)
}

function highStreet(){
  // York Place to Caroline Street. Party walls fan out around the bend.
  function row(start,lots){
    for(const [x,z,d,e,r,c,n,label,kind,paint,style,side] of lots){
      const f=premises(start,[x,z],d,e,r,c,n,label,kind,paint,style,side)
      if(kind==='fruit'||kind==='bread')awning(f,f.w-.18,'#d6b889')
      start=[x,z]
    }
  }
  row([1326.63,500.38],[
    [1332.24,500.88,7.58,7.79,2.61,pale,2,'E. COOLE','cloth',blue],
    [1340.26,501.19,8.624,8.948,2.428,straw,3,'RICHARD HATTON','cloth',ink,'band',1],
    [1346.36,501.41,9.18,8.948,2.512,straw,2,'DRAPER','cloth',ink],
    [1352.79,501.61,8.19,8.836,2.764,straw,2,'R. HATTON','cloth',ink,'',1],
    [1357.99,501.83,8.63,7.536,2.541,brick,2,undefined,'',green],
    [1363.59,501.7,7.3,7.224,2.275,wash,2,'H. GARDINER','cloth',green],
    [1369.12,501.03,8.87,8.264,2.29,pale,2,'J. BUTT','boots',ink,'',1]])
  row([1374.84,503.97],[
    [1383.51,504.55,10.51,8.76,2.345,lime,3,'R. HOW  ·  CHEMIST','herbs',blue,'gable'],
    [1390.26,503.43,9.987,8.057,2.88,brick,2,'J. KEMPSON','fruit',green,'band',1],
    [1394.76,502.11,9.51,8.153,2.37,stock,2,'E. ENGLISH','papers',red],
    [1400.92,500.27,10.886,9.425,2.729,brick,2,'L. CROOK','cloth',ink,'gable'],
    [1405.68,498.87,9.974,8.748,2.925,brick,2,'J. H. SHERRATT','beer',red,'',1],
    [1410.06,497.28,10.285,9.269,2.939,brick,2,undefined,'',green,'gable'],
    [1414.17,495.76,9.368,8.974,2.933,stock,1,'KEMP & CO.','cloth',green]])
  row([1418.94,492.63],[
    [1425.73,491.71,9.223,8.492,2.342,brick,3,'KEMP & CO.','cloth',green,'band',1],
    [1431.32,490.79,9.373,8.528,2.331,pale,2,'W. J. KEMPSON','fruit',blue],
    [1437.75,489.7,9.31,7.063,2.721,brick,2,'W. SLAUGHTER','fruit',green,'dormer'],
    [1442.94,488.74,9.18,8.967,2.486,stock,2,'P. WEBB','beer',red,'',1],
    [1446.32,487.97,9.244,8.932,2.424,brick,1,'T. HELLEN','',red],
    [1449.47,487.28,9.27,8.72,2.41,pale,1,'KEMP & CO.','cloth',green],
    [1453.03,486.58,8.779,8.766,2.16,wash,1,'TIMBS & SON','',ink],
    [1456.57,485.84,8.655,7.268,2.198,brick,1,'D. PETHER','',red],
    [1460.63,485.02,8.645,6.23,2.147,lime,1,'W. VENABLES','cloth',blue],
    [1464.17,484.27,7.739,6.141,2.274,stock,1,'F. WILSON','',green],
    [1468.09,483.46,8.135,6.421,2.198,brick,1,'G. HEELEY','clock',ink],
    [1472.14,482.58,8.126,6.383,2.214,pale,1,'T. HOUNSLOW','fruit',green,'',1],
    [1476.06,481.63,8.1,6.492,2.218,straw,1,'L. WITHERS','beer',red]])
  row([1484.52,479.02],[
    [1488.85,478.07,8.648,6.12,2.416,lime,2,'H. CHAPMAN','bread',ink],
    [1494.56,476.61,9.271,6.739,2.33,brick,2,'POST & TELEGRAPH OFFICE','papers',red,'band',1],
    [1500.37,475.23,9.361,9.109,2.987,brick,2,'W. MATHEWS','boots',blue,'gable'],
    [1506.16,473.94,9.168,9.164,2.99,brick,2,'J. JUDD','beer',green,'gable',1],
    [1512.7,472.01,9.328,6.845,2.577,pale,2,'J. KIRBY','boots',ink]])
  row([1544.47,463.48],[
    [1550.76,461.84,8.48,8.524,2.233,stock,2,'H. SMITH','cloth',green],
    [1556.62,460.21,8.514,8.341,2.517,brick,2,'D. DAVIDSON','fruit',ink],
    [1564.74,457.78,9.01,8.724,2.677,lime,3,'E. HARBRIDGE','bread',blue]])
}

// Moore's Mission Room, girls' school above it, and the earlier club on
// Boulter Street. The 1892 account gives a 15 ft clear hall. The listing
// records the continuous stone head and the three arched classroom lights.
function parish(){
  const hall=run(1512.7,472.01,1526.27,468.71),w=hall.w,d=19.76,h=8.947
  hall.box(0,h/2-.68,-d/2,w,h+1.36,d,brick)
  hall.block(0,-d/2,w,d)
  pitch(face(hall,0,-d/2,pi/2),0,h,0,d,w,4.47,tile,brick)
  for(const k of sides){
    hall.beam(k*w*.514,h,.129,0,h+4.562,.129,.281,trim)
    hall.box(k*(w/2-.392),4.182,.183,.715,9.31,.778,brick)
    for(const y of [.56,4.895,8.622])hall.box(k*(w/2-.392),y,.209,.871,.255,.91,trim)
    opening(hall,k*4.184,2.979,3.118,2.827,3,1)
    hall.box(k*2.604,3.513,.235,.287,2.05,.417,trim)
    hall.beam(k*2.604,2.549,.201,k*2.604,4.53,.538,.175,trim)
  }
  const oak='#362721'
  hall.box(0,1.067,.116,2.36,2.37,.161,oak)
  hall.ball(0,2.138,.146,1.179,.693,.098,oak)
  for(const k of sides){
    hall.box(k*1.323,.936,.203,.28,2.439,.36,trim)
    hall.box(k*1.323,1.269,.233,.431,.196,.421,trim)
    hall.box(k*.572,1.013,.211,1.075,2.064,.078,'#402f24')
    hall.ball(k*.152,1.103,.282,.047,.047,.052,gilt)
  }
  arch(hall,0,2.111,1.31,.847,.23,.271,trim)
  opening(hall,0,3.813,4.591,1.201,5,0)
  hall.box(0,4.647,.198,w-.619,.239,.464,trim)
  function tracery(x,y,d){
    for(const k of sides){
      hall.beam(x+k*d,y,.244,x+k*d*.743,y+.291,.244,.089,trim)
      hall.beam(x+k*d*.743,y+.291,.244,x,y+.512,.244,.089,trim)
    }
  }
  for(const side of sides)for(const j of [-1,0,1])tracery(side*4.184+j*1.039,3.826,.489)
  for(const k of [-1,0,1]){
    const x=k*3.565,y=8.142
    hall.ball(x,y,.086,1.614,.756,.082,'#404648')
    hall.box(x,7.095,.112,3.226,2.146,.091,'#404648')
    for(const side of sides){
      hall.box(x+side*1.685,7.097,.173,.203,2.181,.291,trim)
      hall.box(x+side*.535,7.288,.18,.115,2.55,.182,trim)
    }
    arch(hall,x,y,1.691,.792,.188,.205,trim)
    for(const j of [-1,0,1])tracery(x+j*1.071,j?7.978:8.211,.492)
    hall.box(x,7.247,.19,3.246,.077,.155,cream)
    hall.box(x,5.95,.193,3.555,.167,.316,trim)
  }
  hall.box(0,11.269,.073,.573,.605,.183,trim)
  hall.box(0,11.269,.171,.318,.389,.047,iron)
  const end=face(hall,-w/2,-d/2,-pi/2)
  for(let i=-2;i<=2;i++){
    const x=i*3.61
    for(const y of [2.652,6.884])opening(end,x,y,2.198,2.571,3,1)
    end.box(x+1.794,4.19,.078,.36,9.211,.47,brick)
  }
  const coffee=run(1526.27,468.71,1535.88,465.15)
  shell(coffee,10.34,7.24,3.671,brick,tile)
  coffee.box(0,1.29,.113,coffee.w-.117,4.27,.306,green)
  for(const k of sides)opening(face(coffee,0,.179),k*2.71,1.686,3.12,2.512,3,1)
  door(coffee,0,1.578,2.854,green)
  coffee.sign('VICTORIA  COFFEE  HOUSE',0,3.441,.389,coffee.w-.365,.672,green,gilt)
  for(const y of [3.907,6.688])coffee.box(0,y,.166,coffee.w,.225,.339,trim)
  for(let k=-1;k<=1;k++){
    const x=k*3.026
    opening(coffee,x,5.316,2.078,2.018,2,1,cream)
    for(const side of sides)coffee.box(x+side*.52,5.316,.182,.042,2.018,.066,cream)
    for(const j of [-2,-1,1,2])coffee.box(x,5.316+j*.335,.194,2.078,.034,.055,cream)
  }
  const dormer=face(coffee,0,-1.256,pi/2)
  dormer.box(0,7.664,0,2.837,1.991,2.926,brick)
  pitch(dormer,0,8.661,0,3.027,3.144,1.379,tile,brick)
  opening(face(coffee,0,.191),0,7.911,2.293,1.251,4,2,cream)
  stack(coffee,-3.794,10.831,-4.66,4,brick)
  const flank=face(coffee,coffee.w/2,-5.17,pi/2)
  for(let j=-1;j<=1;j++)for(const y of [1.975,5.491])opening(flank,j*3.131,y,1.981,2.019,3,1)
  for(let j=0;j<13;j++)flank.box(0,7.299+j*.241,.112,10.24-j*.674,.252,.184,j%2?tile:'#914f3a')
  opening(face(flank,0,.171),0,8.334,2.684,1.533,3,1)
}

// Long workshops and small yards follow the plot lines down to the river.
// Keep the two stepped rows of York Place distinct from the main street.
function riverside(s){
  const returns=[
    [1239.25,462.9,1242.17,466.01,5.86,5.88],[1249.23,462.28,1252.17,465.35,4.43,5.74],
    [1251.9,472.69,1256.72,474.75,9.31,5.71],[1259.13,465.33,1261.11,468.73,7.18,4.21],
    [1263.67,469.14,1267.61,467.58,21.01,5.78],[1275.16,480.56,1279.09,479.17,16.01,6.14],
    [1279.54,482.99,1283.68,482.43,24.23,4.92],[1285.31,484.97,1290.28,484.47,16.01,5.22],
    [1291.84,485.73,1295.05,485.46,7.06,4.04],[1295.67,488.07,1300.75,487.57,18.27,5.84],
    [1301.58,470.66,1305.16,470.01,26.49,5.566],[1292.61,439.12,1299.86,437.41,8.58,4.71],
    [1309.03,453.82,1313.91,452.92,22.41,5.18],[1339.67,491.34,1343.12,490.96,8.96,4.61],
    [1354.26,492.17,1359.39,492.03,10.57,5.87],[1362.47,493.59,1366.48,493.06,14.23,5.76],
    [1357.42,445.26,1367.21,445.13,17.96,4.81]]
  for(const [i,[x,z,X,Z,d,h]] of returns.entries()){
    const f=run(x,z,X,Z)
    const rear=shell(f,d,h,Math.min(2.366,d*.29),i%2?stock:brick,i%3?slate:tile)
    door(rear,0,1.25,2.165,green)
    if(h>4.4)sash(rear,0,h-1.2,1.085,1.292)
    for(const j of sides){
      const wing=face(f,j*f.w/2,-d/2,j*pi/2)
      const n=Math.floor(d/3.86)
      for(let k=0;k<n;k++)sash(wing,d*((k+.5)/n-.5),h-1.35,1.077,1.275)
    }
  }
  for(let i=0;i<10;i++){
    const x=1314.15+4.367*i,z=461.73-.572*i
    const f=run(x,z,x+4.367,z-.572)
    const rear=shell(f,7.618,5.369,2.109,i%4===1?wash:brick)
    const j=i%2?1:-1
    door(f,j*1.237,.945,2.141,green)
    sash(f,-j*.669,1.461,1.428,1.448)
    sash(f,-j*.335,4.139,1.219,1.357)
    sash(rear,0,4.139,1.12,1.339)
    if(i%2)stack(f,-2.04,7.174,-3.854,3,brick)
    wall(x,z-7.7,x-3.84,z-33.37,1.264,stock)
  }
  for(const p of [[1221.7,454.03,1234.15,472.96],[1234.15,472.96,1243.44,451.21],
    [1256.82,475.69,1248.24,444.31],[1269.19,478.03,1257.78,440.37],[1279.29,457.17,1273,437.9],
    [1291.46,477.83,1283.4,436.5],[1328.85,493.65,1326.61,461.1],[1349.89,492.7,1347.47,455.74]])
    wall(...p,1.523,'#ac9271')
  for(const [x,z,h] of [[1215,452,12],[1227,449,13],[1234,447,11.9],[1251,438.1,13.5],
    [1265.5,434.2,12],[1283,432.3,9.5],[1291.1,430.6,14],[1301.6,427.6,11],[1310,425.5,12.3],
    [1316.8,424.6,10],[1330,420.4,12.7],[1343,418.9,9.5],[1359.7,418.2,13.9],
    [1245.5,460.4,7.5],[1284,446,6.3],[1321,470,7.2],[1345,466,8.4],[1365,467,9.4]])
    tree(s,...world(x,z),h)
}
export function plainNorth(s){
  oldBurialGround(s)
  bend()
  highStreet()
  parish()
  riverside(s)
}
