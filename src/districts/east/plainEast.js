import {williamAndAlma} from './plainCourts.js'
import {goods as stock} from '../../architecture/shopStock.js'
import {produce} from '../../architecture/foodDisplay.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {plane,hammer,pan,tongs} from '../../architecture/workshopStock.js'
import {blackHorseInn} from './plainBlackHorse.js'
import {plainIronmonger} from './plainIronmonger.js'
import {simonds} from './plainSimonds.js'
import {material} from '../../architecture/materials.js'
import {rail} from './plainCases.js'
import {mixedFront} from './plainStClements.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {angle,world} from '../../survey/southRoads.js'
import {run,face,pitch,shell,stack,sash,door,opening,wall,arch,pediment,ash,stone,trim,oak,slate,pane,brick,cream,iron,gilt,sides,pi} from '../../architecture/range.js'

// The OS changes edition at the bend in St Clement's. Retain Black Horse
// Yard before the 1901 widening. Shop uses follow Kelly’s 1895, pp.208
// and 223, with the 1891/93 concordance for Cowley Road in Oxford History.
// Lost fronts, paint, lettering, displays and rear wings are interpretive.
const rubble='#b19e81'
const red='#9a523d',dusk='#725245',buff='#b39670',render='#d6ceb9',chalk='#e7e0cf'
const grey='#a9ad9f',tile='#86513e',wine='#5b2825',blue='#21374b',pine='#203b32'
const ink='#392d27',white='#e6d2ae'

function walk(s,a,b,A,B,w,c='#baac91'){
  const [x,z]=world((a+A)/2,(b+B)/2)
  s.box(x,-.104,z,Math.hypot(A-a,B-b)+.075,.31,w,c,-angle-Math.atan2(B-b,A-a))
}

function cross(f,x,h,w,r,d,c,roof=slate){
  const g=face(f,x,-d/2+.046,pi/2)
  pitch(g,0,h,0,d,w,r,roof,c)
  for(const k of sides)f.beam(x+k*w*.512,h,.114,x,h+r+.069,.114,.131,cream)
}
function dormer(f,x,h,w=1.46,c=render){
  f.box(x,h+.521,-.83,w,1.336,1.877,c)
  cross(f,x,h+1.154,w+.064,.72,1.786,c)
  sash(face(f,x,.128),0,h+.61,w*.651,.962,2)
}
function panes(f,x,y,w,h,n=3){
  f.box(x,y,.057,w+.166,h+.153,.158,cream)
  f.box(x,y,.152,w,h,.073,pane)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,.205,.057,h,.066,white)
  f.box(x,y,.204,w,.081,.066,white)
  f.box(x,y-h/2-.097,.137,w+.334,.146,.281,stone)
}
// E. Ludecke. An upright behind the wide plate and a rack of
// printed covers in the shorter return. Contents conjectural. Leave
// enough depth ahead of the fall board for the key slip and cheeks.
function upright(f,polish){
  const walnut=material('wood',polish),ebony=material('wood','#271f1c')
  const brass=material('brass','#bb9257')
  f.box(0,.634,.132,1.447,1.268,.343,walnut)
  for(const k of sides){
    f.box(k*.674,.627,.303,.085,1.255,.086,walnut)
    f.box(k*.688,.678,.422,.077,.119,.308,walnut)
    f.cyl(k*.681,.341,.501,.039,.034,.54,walnut,12)
    for(const y of [.123,.162,.547,.59]){
      f.cyl(k*.681,y,.501,.047,.047,.026,walnut,16)
      f.cyl(k*.681,y+.017,.501,.042,.042,.008,brass,16)
    }
    f.box(k*.632,.062,.381,.189,.124,.416,walnut)
    f.box(k*.328,.343,.316,.564,.417,.032,oak)
    f.box(k*.328,.343,.328,.526,.381,.038,walnut)
    f.box(k*.072,.067,.401,.04,.022,.168,brass)
    f.ball(k*.072,.071,.496,.027,.014,.052,brass)
  }
  for(const y of [.586,.823,1.232]){
    const z=y===.586?.526:.367
    rail(f,0,y,z,1.484,walnut,[[-.069,0],[.01,0],[.013,.008],[.017,.008],[.029,.029],
      [.039,.034],[.041,.039],[.041,.051],[-.069,.051]],.178)
  }
  f.box(0,1.291,.149,1.515,.039,.47,walnut)
  f.box(0,.651,.409,1.362,.077,.338,ebony)
  for(let j=0;j<52;j++){
    const x=(j-25.5)*.024
    f.box(x,.701,.482,.023,.027,.159,cream)
    if(j<51&&![1,4].includes(j%7))f.box(x+.012,.719,.445,.012,.019,.088,ebony)
  }
  f.box(0,.798,.377,1.298,.106,.042,walnut)
  f.box(0,.782,.399,.174,.009,.004,brass)
  if(polish==='#553429')return
  for(const k of sides){
    f.box(.144*k,1.038,.366,.276,.333,.027,cream)
    tradePrint(f,'music',.144*k,1.038,.382,.262,.317,k>0?1:0)
  }
}
function goods(f,x,w,kind,base){
  const b=(u,y,z,a,h,d,c)=>f.box(x+u,y,z,a,h,d,c)
  if(kind==='fruit'){
    // The upper crate is braced back to the lining.
    const count=Math.floor((w-.08)/.497),bays=Math.ceil(w/1.064)
    const wood=material('wood',oak)
    for(let i=0;i<=bays;i++){
      const u=(w-.088)*(i/bays-.5)
      b(u,1.033,.011,.054,.782,.029,wood)
      b(u,.701,.242,.054,.121,.437,wood)
      f.beam(x+u,1.094,.019,x+u,1.367,.418,.045,wood)
    }
    for(let row=0;row<2;row++){
      const y=base+.153+row*.596
      b(0,y,.254,w,.169,.466,material('wood',buff))
      for(let i=0;i<count;i++){
        const u=x+w*((i+.5)/count-.5)
        produce(f,u,y+.0845,.255,i+row,false,[red,'#93a451','#d77b35'][(i+row)%3])
        if(i===1||i===count-2)tradePrint(f,'produce',u,y,.488,.165,.098,0)
      }
    }
  }else if(kind==='boots'||kind==='iron'){
    const count=Math.floor((w-.08)/.478)
    for(let j=0;j<2;j++){
      const y=base+.118+j*.584
      b(0,y,.302,w,.084,.447,oak)
      for(let i=0;i<=Math.floor(w/1.01);i++){
        const u=(w-.083)*(i/Math.max(1,Math.floor(w/1.01))-.5)
        b(u,y+.243,.09,.052,.576,.077,oak)
        if(j)f.beam(x+u,y-.235,.096,x+u,y-.038,.493,.038,oak)
      }
      for(let i=0;i<count;i++){
        const u=x+w*((i+.5)/count-.5)
        if(kind==='boots')stock(face(f,0,-.071),u,y+.042,i,j,{trade:kind})
        else if(j)pan(f,u,y+.042,.325,i)
        else if(i%3===1)tongs(f,u-.099,y+.042,.309)
        else{
          plane(f,u,y+.042,.236)
          hammer(f,u-.137,y+.042,.421)
        }
      }
    }
  }else if(kind==='music'&&w>3){
    const count=Math.floor(w/1.61)
    for(let i=0;i<count;i++){
      const spot=x+w*((i+.5)/count-.5)
      upright(placed(f,spot,0,0,base),['#382c24','#783e23','#553429'][i%3])
    }
  }else{
    const trade=kind==='papers'?'paper':kind
    const count=Math.floor(w/(trade==='chair'?.845:trade==='cloth'?.605:.493))
    const shelves=trade==='chair'?1:trade==='bread'||trade==='beer'?3:2
    for(let j=0;j<shelves;j++){
      const y=base+.054+(trade==='bread'?.405:trade==='beer'?.481:.652)*j
      b(0,y,.296,w,.043,.491,oak)
      b(0,y-.006,.545,w,.036,.018,material('wood','#976745'))
      if(j)for(const k of sides)f.beam(x+k*w*.384,y-.245,.063,x+k*w*.384,y-.025,.422,.031,iron)
      for(let i=0;i<count;i++)stock(f,x+w*((i+.5)/count-.5),y+.0215,i,j,{trade,spacing:w/count,shelves})
    }
  }
}

// Every street interval is a frontage on the sheet, measured in the
// direction it reads from the street. The boundaries include party walls.
export function premises(p,q,d,h,r,c,n,name,kind,paint,style='',hand=-1,options={}){
  const role=c===rubble?'rubble':c===stone?'ashlar':
    [brick,red,buff,'#9e533e','#b28c62','#a67554'].includes(c)?'brick':'render'
  const f=mixedFront(p,q,d,h,r,c,n,name,kind,paint||pine,style,hand,
    {role,cover:style==='tile'?tile:slate,goods,...options})
  const w=f.w
  if(style==='dormer'&&!options.pair)for(let i=0;i<n;i++)dormer(f,w*((i+.5)/n-.5),h-.046,Math.min(1.65,w/n*.712))
  if(style==='gable'){
    cross(f,0,h-.07,w-.033,r+.263,d*.543,c,tile)
    opening(face(f,0,.066),0,h+.654,1.452,.942,3,0)
  }
  return f
}

function row(p,plots){
  for(const [x,z,...data] of plots){
    premises(p,[x,z],...data)
    p=[x,z]
  }
}
function cowley(){
  row([1309.52,549.78],[
    // The two narrow end lights flank each principal sash on the
    // surviving double front. The division into the two shops of
    // the 1893 sequence is inferred, as is the deployed bread blind.
    [1316.06,554.67,8.491,6.933,3.222,brick,2,'G. J. WAKELIN','boots',wine,'dormer',1,
      {pair:true}],
    [1319.42,557.18,8.852,8.316,2.197,render,1,'H. TYRRELL','fruit',pine,'',1,{case:{plates:2,head:2.659,blind:true,fan:false}}],
    [1323.96,560.24,8.122,8.289,2.184,brick,1,undefined,undefined,wine,'',-1,{offset:.721}],
    [1327.46,562.54,9.145,8.261,2.122,chalk,1,'J. PIKE','bread',pine,'',-1,{offset:-.39,case:{base:.476,plates:1,head:2.507,blind:true,fan:false,splay:.093}}],
    [1331.89,565.11,8.673,8.252,2.062,chalk,1,'','bread',pine,'',-1,{case:{base:.49,fan:false,plates:2,head:2.532,board:.331}}],
    [1336.21,567.73,10.423,8.342,2.419,render,2,'F. WESTON','barber',wine,'',1,{case:{detail:'fine',plates:1,base:.718,board:.516}}],
    [1340.03,569.92,9.292,8.385,2.391,brick,1],
    [1344.41,572.47,9.842,8.388,2.185,buff,2],
    [1350.64,575.84,9.217,7.154,2.343,red,2],
    [1359.63,580.91,9.621,6.373,2.103,stone,3,'JOHN DEAN & SON','iron',blue,'band',1,{case:{centre:-1.08,plates:3,detail:'fine',fan:true,board:.527}}]
  ])
  // Nos 25–39 before the loss of the two shops on the corner of the yard.
  row([1367.19,585.36],[
    [1372.27,588.57,8.481,6.57,2.011,rubble,1,'E. ENGLISH','papers',pine,'',1,{case:{plates:1,head:2.557,fan:false,blind:true}}],
    [1377.38,591.07,8.266,8.694,2.159,render,2,'H. GREENAWAY','papers',blue,'',-1,{case:{detail:'fine',plates:3,head:2.872}}],
    [1382.14,593.12,9.392,8.633,2.177,buff,1],
    [1386.29,595.34,10.891,8.666,2.219,render,1],
    [1390.68,597.47,9.025,8.612,2.283,brick,2,'F. G. TANNER','chair',wine],
    [1394.67,599.31,7.367,6.193,2.192,render,1,'T. H. ABBOTT','boots',pine]
  ])
  // No.37/39. One refaced C17 building, twin dormers and end stacks.
  const old=run(1394.67,599.31,1406.04,603.84)
  shell(old,6.48,5.684,2.484,ash,tile)
  for(const k of sides){
    const x=k*old.w/4
    sash(old,x,4.214,2.06,1.423)
    dormer(old,x,5.658,1.813,ash)
    door(old,k*.83,1.048,2.209)
    sash(old,k*3.769,1.496,2.08,1.47)
    stack(old,k*(old.w*.5-.611),7.792,-3.292,2,rubble)
  }
  old.sign('J. MOUNTFORD',3.721,2.744,.2,3.168,.357,wine,gilt)
  row([1406.04,603.84],[
    [1416.24,608.23,8.012,7.321,2.371,buff,3,'E. LUDECKE','music',ink,'dormer',-1,{case:{plates:2,centre:1.52,detail:'fine',leaf:1.172}}],
    [1420.47,609.72,8.154,8.58,2.32,render,1,'J. GANTER','clock',blue,'',1,{case:{plates:1,detail:'fine',fan:true}}],
    [1425.46,611.97,9.146,8.52,2.488,brick,2,'J. C. ADAMS','paint',pine],
    [1430.19,613.79,11.541,8.631,2.74,brick,2]
  ])
  row([1438.04,616.84],[
    [1444.44,619.23,9.271,6.311,2.644,rubble,2],
    [1449.64,621.42,7.625,6.172,2.186,render,2]
  ])
  row([1473.13,628.33],[
    [1479.28,630.06,10.646,8.29,2.651,brick,2,'M. A. SMITH','cloth',blue],
    [1485.56,631.72,8.436,8.245,2.688,red,2]
  ])
  row([1497.09,634.81],[
    [1501.11,636.13,7.272,6.431,2.051,render,1,'W. PITT','cloth',wine],
    [1506.76,637.71,8.353,6.364,2.142,buff,2,'A. E. SHURROCK','cloth',ink],
    [1512,639.18,7.202,6.337,2.056,brick,2],
    [1516.11,640.52,6.782,6.342,2.056,stone,1],
    [1521.58,642.05,7.16,6.703,2.561,render,2,'W. HOLLIDAY','beer',pine,'tile']
  ])
  row([1533.62,649.23],[
    [1538.62,651.51,8.542,6.261,2.31,red,1,'J. McLEAN','cloth',blue],
    [1543.69,653.49,9.692,6.283,2.31,buff,1],
    [1548.89,655.62,8.761,6.227,2.31,brick,1,'T. H. EVANS','iron',pine],
    [1553.98,657.89,9.623,6.271,2.31,render,1],
    [1559.28,660.24,9.583,6.217,2.31,brick,1,'W. G. BURCHELL','cloth',ink]
  ])
}

function blackHorse(s){
  blackHorseInn(s)
  walk(s,1366.18,534.91,1365.63,541.11,14.592,'#a59276')
}

function clements(){
  // The numbers increase westwards, closing on the Plain.
  row([1357.56,515.91],[
    [1344.91,514.22,8.511,5.662,2.478,brick,4,'RICHARD HATTON','boots',ink,'dormer',-1,{case:{centre:.78,plates:4,base:.633,fan:true,head:2.611,detail:'fine'}}],
    [1340.18,513.79,7.556,5.537,2.18,rubble,1,'E. WHITFORD','cloth',pine,'',1,{case:{plates:1,base:.672,fan:false,head:2.472}}],
    [1332.84,512.61,7.466,5.508,2.268,render,2,'J. PHILLIPS','bread',blue,'',-1,{case:{centre:-.211,plates:2,blind:'stripe',head:2.608}}],
    [1325.91,511.91,8.98,5.437,2.21,buff,2,'W. TRUEMAN','beer',wine,'',1,{case:{plates:4,base:.786,board:.478,fan:true,detail:'fine'}}],
    [1320.23,511.21,8.641,6.271,2.371,brick,2,'C. RIPPINGTON','iron',pine,'',-1,{case:{plates:3,head:2.86,fan:false,splay:.036}}],
    [1315.26,510.52,8.58,7.067,2.74,brick,1],
    [1311.77,510.04,8.979,7.364,2.407,chalk,1,'E. UNDERHILL','bread',pine,'',1,{case:{plates:1,base:.493,tiled:true,ink:'#fff3d4'}}]
  ])
  // Nos 89-94, NHLE 1047127. Three plastered storeys, changing from
  // one to two upper sashes and with shop fronts at 89, 93 and 94.
  row([1465.94,499.32],[
    [1458.34,501.26,9.163,8.411,2.752,buff,2,'OXFORD CO-OPERATIVE','bread',pine,'band',1,{case:{centre:-.57,plates:2,blind:'stripe',tiled:true,detail:'fine'}}],
    [1453.79,502.24,7.841,7.781,2.07,red,1],
    [1449.57,503.42,6.861,7.793,1.894,chalk,1,'F. VALTERS & CO','papers',wine],
    [1444.19,504.71,7.767,7.825,1.931,render,1,undefined,undefined,ink,'',1,{offset:.375}],
    [1439.61,505.92,6.741,7.867,1.907,grey,1,undefined,undefined,ink,'',-1,{offset:-.435}],
    [1434.06,507.28,7.685,7.893,1.936,chalk,1,undefined,undefined,ink,'',1,{offset:.26}],
    [1427.54,509.02,8.379,7.914,1.878,render,2,'E. CROSS','bread',ink,'',-1,{case:{centre:.318,plates:2,fan:true,tiled:true}}],
    [1421.33,510.72,8.462,7.859,1.913,chalk,2,'J. HAWES','fruit',pine,'',1,{case:{plates:3,blind:true}}],
    [1416.48,512.14,7.253,8.63,2.159,brick,1],
    [1410.93,513.54,7.817,8.612,2.097,buff,2],
    [1405.78,514.74,10.581,8.688,2.424,buff,2,'J. GRANT','cloth',blue],
    [1396.63,517.16,8.141,8.726,2.431,brick,3,'CITY TECHNICAL SCHOOL','papers',ink,'band',-1,{school:true}],
    [1390.46,518.49,7.673,8.416,2.215,rubble,2],
    [1381.03,519.54,6.266,6.248,2.094,render,2]
  ])
}

function stoneAlms(s){
  // Stone's Hospital (1700). Historic England 1047125 specifies eight
  // dwellings and dormers, the armorial frontispiece, piers and end stacks.
  const f=run(1513.92,499.34,1485.78,506.65)
  const w=f.w,d=6.492,h=5.849,r=2.716
  for(const k of sides){
    const l=w/2-.981
    f.box(k*(w-l)/2,h/2-.546,-d/2,l,h+1.092,d,ash)
    f.block(k*(w-l)/2,-d/2,l,d)
    for(const y of [.321,2.931,h-.202])f.box(k*(w-l)/2,y,-d/2,l+.071,.209,d+.278,trim)
  }
  f.box(0,4.326,-d/2,2.062,3.329,d,ash)
  f.box(0,4.342,.296,4.134,3.234,.728,stone)
  for(const k of sides){
    f.box(k*1.518,.824,.257,1.076,3.912,.686,stone)
    f.box(k*1.081,1.154,.634,.215,3.356,.212,trim)
    f.box(k*1.897,2.393,.633,.282,6.344,.237,trim)
  }
  opening(face(f,0,.617),0,4.285,1.493,1.823,2,1)
  pediment(face(f,0,.592),0,5.78,4.291,1.974,ash)
  f.ball(0,6.413,.931,.616,.422,.101,trim)
  f.sign('1700',0,6.347,1.037,.583,.252,ash,ink)
  f.ball(0,7.211,.891,.217,.264,.098,rubble)
  for(const [x,y] of [[-.085,7.258],[.085,7.258],[0,7.119]])f.ball(x,y,.99,.056,.055,.028,cream)
  const front=[-w/2,h,0],back=[-w/2,h,-d],ridge=[-w/2+3.001,h+r,-d/2]
  const opposite=p=>[-p[0],p[1],p[2]]
  const tri=(a,b,c)=>[...a,...b,...c]
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute([
    ...tri(front,back,ridge),...tri(opposite(front),opposite(ridge),opposite(back)),
    ...[front,back].flatMap(v=>[...tri(v,ridge,opposite(ridge)),...tri(v,opposite(ridge),opposite(v))])
  ],3))
  roof.computeVertexNormals()
  const tiles=new T.Mesh(roof,new T.MeshLambertMaterial({color:'#817763',side:T.DoubleSide}))
  tiles.castShadow=tiles.receiveShadow=true;f.add(tiles)
  f.box(0,h+r,-d/2,w-5.81,.131,.166,rubble)
  const rear=face(f,0,-d,pi)
  for(const k of sides){
    const x=k*(w/2-1.56)
    f.box(x,7.138,-3.346,.988,4.872,1.38,rubble)
    for(const y of [9.065,9.591])f.box(x,y,-3.346,1.201,.194,1.472,trim)
    for(let i=0;i<4;i++){
      const a=k*(3.41+i*2.83)
      dormer(f,a,5.778,1.316,ash)
      for(const y of [1.586,4.366]){
        opening(f,a,y,1.122,1.437,2,1)
        panes(rear,a,y,1.045,1.364,2)
      }
    }
  }
  // Stone gate follows the same axis as the passage.
  for(const k of sides){
    const u=k*1.91
    f.box(u,.975,7.944,.741,3.227,.737,ash)
    for(const y of [.408,2.312,2.544])f.box(u,y,7.944,.936,.169,.919,trim)
    f.ball(u,2.964,7.944,.344,.336,.344,stone)
    f.obstacle(u,7.944,.791,.791)
    const l=w/2-1.91
    f.box(k*(1.91+l/2),.436,7.944,l,2.211,.537,stone)
    f.box(k*(1.91+l/2),1.542,7.944,l,.134,.677,trim)
    f.obstacle(k*(1.91+l/2),7.944,l,.566)
    tree(s,...world(...f.point(k*9.18,4.761)),6.26)
  }
  const [a,b]=f.point(0,11.102),[A,B]=f.point(0,-12.22)
  walk(s,a,b,A,B,2.461)
  wall(1484.27,498.38,1492.67,538.85,1.866)
  wall(1492.67,538.85,1514.94,532.08,1.762)
  wall(1520.72,531.62,1540.37,526.13,1.762)
  wall(1540.37,526.13,1525.35,483.71,1.914)
}

function service(a,b,A,B,d,h,c=rubble,roof=slate){
  const f=run(a,b,A,B)
  shell(f,d,h,d*.317,c,roof)
  const n=Math.max(1,Math.floor(f.w/3.662))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i%3===0){
      f.box(x,.817,.065,1.535,2.751,.199,oak)
      for(const y of [.35,1.86])f.box(x,y,.196,1.581,.119,.154,dusk)
      f.beam(x-.634,.447,.188,x+.634,1.816,.188,.113,dusk)
    }else panes(f,x,1.653,1.419,1.026,2)
    if(h>4.541)panes(f,x,3.886,1.172,1.166,2)
  }
  return f
}

function yards(s){
  // Stable ranges survive on the map to the south and west of the inn.
  service(1348.71,544.36,1350.09,532.98,8.816,5.074,brick,tile)
  service(1341.47,531.24,1343.84,522.49,4.52,3.143)
  service(1313.77,528.53,1324.17,529.61,4.019,3.053,brick)
  service(1311.42,520.99,1329.35,522.19,1.606,2.783)
  service(1310.76,533.49,1315.38,534.18,3.493,3.458)
  service(1357.75,550,1348.81,548.15,2.956,3.533,brick)
  service(1372.2,555.53,1359.76,552.51,3.422,3.768,red)
  service(1384.39,540.34,1384.01,525.39,4.581,4.965,stone)
  service(1393.14,563.71,1391.59,543.99,4.846,4.824)
  service(1399.11,561.3,1398.47,556.29,2.482,2.674,red)
  service(1380.42,569.23,1392.31,572.49,4.116,3.527,brick)
  service(1398.28,573.87,1392.14,587.33,3.182,4.266,brick)
  service(1425.36,601.46,1425.84,593.77,4.342,4.841)
  service(1439.29,610.41,1440.12,588.01,2.011,2.777,brick)
  // The hall along the northern end of William Street, with tall
  // paired lights to the court and a narrow west return.
  const hall=run(1430.54,541.69,1458.69,534.92)
  const rear=shell(hall,8.416,5.636,2.901,buff)
  for(let j=-3;j<=3;j++)for(const g of [hall,rear]){
    opening(g,j*3.832,2.821,1.939,3.198,2,2)
    arch(g,j*3.832,4.446,1.079,.48)
  }
  const end=face(hall,hall.w/2,-4.208,pi/2)
  door(end,0,1.773,2.815)
  opening(end,0,5.078,1.628,2.427)
  arch(end,0,6.416,.935,.472)
  service(1459.23,540.46,1461.31,547.46,5.162,4.547,red)
  service(1464.41,541.41,1475.74,538.63,6.031,3.721,rubble)
  for(const e of [
    [1309.4,532.56,1330.06,535.13],[1324.51,529.45,1339.18,531.41],
    [1329.56,530.09,1327.17,546.56],[1339.72,539.91,1337.75,551.34],
    [1348.8,544.36,1358.28,545.94],[1358.28,545.94,1368.06,546.91],
    [1368.06,546.91,1374.31,543.05],[1389.6,541.77,1430.17,542.61],
    [1391.82,527.34,1392.57,539.43],[1401.04,522.84,1405.23,540.06],
    [1414.41,521.41,1419.36,539.85],[1420.97,518.47,1425.61,530.23],
    [1428.38,517,1431.59,530.31],[1456.59,509.39,1462.62,532.91],
    [1392.61,563.22,1424.89,571.29],[1407.46,542.21,1408.27,566.76],
    [1417.04,542.56,1419.07,569.68],[1424.89,571.29,1425.17,579.49],
    [1425.17,579.49,1437.59,580.36],[1405.48,565.86,1408.21,595.82],
    [1417.42,569.37,1417.47,601.42],[1437.24,580.4,1436.51,615.94],
    [1444.63,615.62,1457.16,619.48],[1486.21,558.19,1490.21,587.64],
    [1490.21,587.64,1495.18,624.51]
  ])wall(...e,1.669,rubble)
  for(const [x,z,h] of [[1329,540,4.85],[1356,543,5.82],[1402,537,3.93],[1412,550,5.416],[1419,579.61,5.64],
    [1431,573,3.798],[1449,605.31,5.74],[1484.26,594.5,6.47],[1490.56,583.31,4.92],[1502,567,6.23],
    [1492.45,605.9,5.91],[1546,596.7,6.71],[1552.33,577.74,5.36],[1536.2,511.82,7.58],[1517.12,521.66,8.32]])
    tree(s,...world(x,z),h)
  walk(s,1378.91,540.29,1428.11,540.96,2.033)
  walk(s,1458.38,536.01,1479.61,531.54,2.57)
}

export function plainEast(s){
  plainIronmonger(goods)
  simonds()
  cowley()
  blackHorse(s)
  clements()
  stoneAlms(s)
  yards(s)
  williamAndAlma()
}
