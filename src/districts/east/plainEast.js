import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {angle,world} from '../../survey/southRoads.js'
import {run,face,pitch,shell,stack,sash,door,opening,wall,arch,pediment,ash,stone,trim,oak,slate,pane,brick,cream,iron,gilt,sides,pi} from '../central/highSouthStone.js'

// The OS changes edition at the bend in St Clement's. Retain Black Horse
// Yard before the 1901 widening. Shop uses follow Kelly’s 1895, pp.208
// and 223, with the 1891/93 concordance for Cowley Road in Oxford History.
// Lost fronts, paint, lettering, displays and rear wings are interpretive.
export const plainEastViews=[
  ['Black Horse Inn',1368.1,510.47,185,1.66,8],
  ['St Clement’s shops',1419.15,506.9,115,1.69,7],
  ['Stone’s Almshouses',1496.9,484.9,167,1.69,7],
  ['Cowley Road',1316.92,565.62,104,1.71,6],
  ['Black Horse Yard',1375.22,553.1,18,1.68,6],
  ['William Street',1459.06,593.08,351,1.7,7]
]
const rubble='#b19e81'
const red='#9a523d',dusk='#725245',buff='#b39670',render='#d6ceb9',chalk='#e7e0cf'
const grey='#a9ad9f',tile='#86513e',wine='#5b2825',blue='#21374b',pine='#203b32'
const ink='#392d27',painted='#d8cca9',white='#e6d2ae'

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
function goods(f,x,w,kind){
  const b=(u,y,z,a,h,d,c)=>f.box(x+u,y,z,a,h,d,c)
  if(kind==='papers'){
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const u=w*((i+.5)/4-.5)
      b(u,1.04+j*.752,.193,w*.214,.613,.102,cream)
      for(let k=0;k<4;k++)b(u,1.259+j*.752-k*.073,.251,w*.16,k?.015:.063,.015,k?ink:wine)
    }
  }else if(kind==='clock'){
    f.cyl(x,1.57,.199,.706,.706,.218,gilt,20,0,pi/2)
    f.cyl(x,1.57,.323,.618,.618,.055,cream,20,0,pi/2)
    f.beam(x,1.57,.364,x-.26,1.74,.364,.054,ink)
    f.beam(x,1.57,.364,x+.36,1.942,.364,.04,ink)
  }else if(kind==='beer'||kind==='herbs'){
    for(const y of [.894,1.597]){
      b(0,y-.093,.198,w,.09,.271,oak)
      const count=Math.min(12,Math.floor(w/.321))
      for(let i=0;i<count;i++){
        const u=x+w*((i+.5)/count-.5)
        const c=kind==='beer'?i%2?pine:oak:i%2?'#446471':'#845535'
        f.cyl(u,y+.132,.196,.107,.107,.347,c,7)
        f.cyl(u,y+.375,.196,.045,.062,.152,c,7)
        f.box(u,y+.12,.302,.113,.129,.016,painted)
      }
    }
  }else if(kind==='boots'||kind==='iron'){
    for(let j=0;j<2;j++){
      b(0,.917+j*.653,.246,w,.084,.313,oak)
      for(let i=-1;i<=1;i++){
        const u=i*w*.287,y=1.054+j*.653,c=kind==='boots'&&!j?oak:iron
        if(kind==='boots'){
          b(u,y,.239,.461,.184,.161,c)
          b(u+.106,y+.157,.239,.237,.396,.17,c)
        }else{
          f.cyl(x+u,y+.095,.228,.121,.171,.317,c,8)
          f.cyl(x+u,y+.315,.228,.071,.128,.149,c,8)
        }
      }
    }
  }else if(kind==='music'){
    b(0,1.302,.238,w*.66,.954,.284,oak)
    for(let i=0;i<22;i++)b(w*((i+.5)/22-.5)*.62,1.214,.392,w*.025,.207,.06,i%3?cream:ink)
    b(0,1.867,.193,w*.73,.082,.351,red)
  }else if(kind==='fruit'||kind==='bread'){
    for(let j=0;j<2;j++){
      b(0,.846+j*.596,.235,w,.169,.314,buff)
      for(let i=0;i<7;i++)f.ball(x+w*((i+.5)/7-.5),1.065+j*.596,.222,.172,.134,.17,kind==='bread'?'#c09152':i%2?red:'#9d9a44')
    }
  }else{
    for(let i=0;i<6;i++)b(0,.799+i*.213,.21,w*(.79-i*.048),.191,.25,[red,blue,cream,buff,pine,oak][i])
  }
}

export function shop(f,name,kind,color,side=-1){
  const w=f.w,dx=side*(w/2-.874),x=-side*.664,a=w-1.992
  f.box(0,1.125,.053,w-.05,3.604,.141,color)
  f.box(x,1.573,.138,a,1.979,.098,'#2e3334')
  goods(f,x,a,kind)
  f.box(x,.57,.262,a+.14,.109,.484,color)
  const n=Math.max(2,Math.round(a/1.102))
  for(let i=0;i<=n;i++)f.box(x+a*(i/n-.5),1.589,.417,.073,2.085,.084,color)
  f.box(x,2.152,.412,a,.079,.081,color)
  for(const u of [-w/2+.111,w/2-.111,dx-side*.682]){
    f.box(u,1.046,.186,.245,3.562,.362,color)
    for(const y of [.36,2.471])f.box(u,y,.209,.337,.192,.426,color)
  }
  f.box(dx,1.137,.143,1.082,2.893,.131,oak)
  f.box(dx,1.729,.228,.828,1.236,.046,pane)
  f.box(dx,.567,.252,.796,.626,.091,color)
  f.ball(dx+side*.392,1.01,.279,.049,.053,.048,gilt)
  f.box(0,2.866,.247,w-.039,.586,.432,color)
  if(name)f.sign(name,0,2.862,.479,w-.285,.511,color,gilt)
  for(const y of [2.597,3.182])f.box(0,y,.235,w,.088,.653,color)
}

// Every street interval is a frontage on the sheet, measured in the
// direction it reads from the street. The boundaries include party walls.
export function premises(p,q,d,h,r,c,n,name,kind,paint,style='',hand=-1){
  const f=run(...p,...q),w=f.w
  const rear=shell(f,d,h,r,c,style==='tile'?tile:slate)
  const floors=h>7.68?3:2
  const head=name!==undefined?3.25:2.966
  const step=(h-head)/(floors-1)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    for(let j=0;j<floors-1;j++){
      const y=head+step*(j+.481),wh=Math.min(step*.63,j?1.427:1.786)
      if(style==='stone')opening(f,x,y,1.46,wh,2,1)
      else{
        sash(f,x,y,Math.min(1.283,w/n*.589),wh)
        if(c===brick||c===red||c===buff)f.box(x,y+wh/2+.123,.121,1.586,.193,.32,stone)
      }
      if(w>4.8||i===0)panes(rear,x,y,1.025,wh*.861,2)
    }
    if(style==='dormer')dormer(f,x,h-.046,Math.min(1.65,w/n*.712))
  }
  if(name!==undefined)shop(f,name,kind,paint,hand)
  else{
    door(f,hand*(w/2-.971),1.033,2.24,paint||pine)
    sash(f,-hand*.67,1.47,Math.min(1.783,w-.962*3),1.64)
  }
  if(style==='gable'){
    cross(f,0,h-.07,w-.033,r+.263,d*.543,c,tile)
    opening(face(f,0,.066),0,h+.654,1.452,.942,3,0)
  }
  if(style==='band')f.box(0,head+.021,.092,w,.183,.267,ash)
  stack(f,w/2-.598,h+r-.44,-d*.497,w>7.18?3:2,brick)
  return f
}

function plain(){
  // Three pale gables, two with contrasting brick string courses, then
  // the splayed corner of Simonds's depot and the dormers along Cowley.
  const a=run(1304.82,509.66,1302.38,526.24)
  shell(a,7.69,7.353,2.853,chalk,tile)
  for(let i=-1;i<=1;i++){
    const x=i*a.w/3
    cross(a,x,7.283,a.w/3-.042,2.972,4.268,chalk,tile)
    opening(a,x,5.187,2.369,2.192,3,1)
    opening(face(a,x,.069),0,8.077,1.652,1.062,3,0)
    const g=face(a,x,0)
    g.w=a.w/3-.037
    shop(g,'',i===1?'papers':'cloth',i===1?blue:ink,i<0?1:-1)
  }
  const side=face(a,-a.w/2,-3.845,-pi/2)
  side.w=7.69
  opening(side,0,5.187,2.314,2.186,3,1)
  shop(side,'A. SAVAGE','papers',ink)
  stack(a,6.83,9.673,-4.263,3,brick)
  const b=run(1302.38,526.24,1300.22,538.61)
  shell(b,8.776,8.715,2.722,red)
  for(const k of sides){
    const x=k*b.w/4
    cross(b,x,8.674,b.w/2-.086,2.636,4.864,red)
    for(const y of [4.469,7.351])opening(b,x,y,2.571,1.891,3,1,stone)
    opening(face(b,x,.092),0,9.438,1.329,1.031,2,0)
    const g=face(b,x,0);g.w=b.w/2
    shop(g,'','cloth',k<0?wine:pine,k)
    stack(b,x,10.847,-5.954,2,brick)
  }
  for(const y of [3.34,5.853,8.653])b.box(0,y,.126,b.w,.149,.331,stone)
  const c=run(1300.22,538.61,1300.28,542.17)
  const d=run(1300.28,542.17,1309.52,549.78)
  for(const f of [c,d]){
    shell(f,f===c?2.176:8.562,6.926,f===c?1.984:3.894,cream,tile)
    if(f===d)shop(f,'H. & G. SIMONDS LTD','beer',pine)
    else{
      opening(f,0,1.498,2.923,1.893,3,1)
      f.sign('BREWERS',0,2.924,.239,3.419,.468,pine,gilt)
    }
    const count=f===d?4:1
    for(let i=0;i<count;i++){
      const x=f.w*((i+.5)/count-.5)
      opening(f,x,4.782,2.059,2.019,3,1)
      if(f===d)dormer(f,x,6.913,1.822,red)
    }
    for(const y of [3.346,6.69])f.box(0,y,.142,f.w,.199,.491,brick)
  }
  stack(d,2.482,10.351,-4.586,3,brick)
}

function row(p,plots){
  for(const [x,z,...data] of plots){
    premises(p,[x,z],...data)
    p=[x,z]
  }
}
function cowley(){
  row([1309.52,549.78],[
    [1316.06,554.67,8.491,6.933,3.937,brick,3,'G. J. WAKELIN','boots',wine,'dormer',1],
    [1319.42,557.18,8.852,6.361,2.197,render,1,'H. TYRRELL','fruit',pine],
    [1323.96,560.24,8.122,6.262,2.184,buff,1,'H. BEESLEY','papers',blue],
    [1327.46,562.54,9.145,6.218,2.122,chalk,1,'J. PIKE','bread',pine,'',1],
    [1331.89,565.11,8.673,6.209,2.062,chalk,1,'BAKER','bread',pine],
    [1336.21,567.73,10.423,8.342,2.419,render,2,'F. WESTON','cloth',wine],
    [1340.03,569.92,9.292,8.385,2.391,brick,1],
    [1344.41,572.47,9.842,8.388,2.185,buff,2],
    [1350.64,575.84,9.217,7.154,2.343,red,2],
    [1359.63,580.91,9.621,6.373,2.103,stone,3,'JOHN DEAN & SON','iron',blue,'band',1]
  ])
  // Nos 25–39 before the loss of the two shops on the corner of the yard.
  row([1367.19,585.36],[
    [1372.27,588.57,8.481,6.57,2.011,rubble,1,'E. ENGLISH','papers',pine,'',1],
    [1377.38,591.07,8.266,8.694,2.159,render,2,'H. GREENAWAY','papers',blue],
    [1382.14,593.12,9.392,8.633,2.177,buff,1],
    [1386.29,595.34,10.891,8.666,2.219,render,1],
    [1390.68,597.47,9.025,8.612,2.283,brick,2,'F. G. TANNER','cloth',wine],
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
    [1416.24,608.23,8.012,7.321,2.371,buff,3,'E. LUDECKE','music',ink,'dormer'],
    [1420.47,609.72,8.154,8.58,2.32,render,1,'J. GANTER','clock',blue],
    [1425.46,611.97,9.146,8.52,2.488,brick,2,'J. C. ADAMS','cloth',pine],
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
  // NHLE 1047128. Four north gables, timber bar front, projecting
  // tiled pent, the smaller cottage on the west and the old stabling.
  const f=run(1376.68,523.36,1359.58,527.59)
  const rear=shell(f,6.462,5.029,2.926,render,tile)
  f.box(0,1.04,.361,f.w-.124,3.16,.71,brick)
  f.box(0,1.681,.761,f.w-.562,1.676,.141,ink)
  const n=4
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    cross(f,x,4.841,f.w/n-.101,2.738,3.683,i<2?tile:render,tile)
    if(i<2)opening(f,x,5.813,2.264,1.117,4,0,cream)
    else panes(face(f,x,.124),0,5.767,.987,1.129,2)
    if(i===0||i===1)opening(f,x,3.871,2.688,1.273,4,1,white)
    else sash(f,x,3.89,1.646,1.351,2)
    panes(face(f,x,.786),0,1.635,3.091,1.324,5)
    opening(rear,x,3.874,1.408,1.222,2,1)
  }
  for(const x of [-4.328,4.328])door(face(f,x,.741),0,1.178,2.345,wine)
  for(const y of [.726,2.532])f.box(0,y,.936,f.w+.088,.141,.24,ink)
  f.box(0,2.846,.593,f.w+.387,.14,1.481,tile,0,0,.391)
  f.box(0,2.784,1.296,6.682,.586,.121,ink)
  f.sign('BLACK HORSE INN',0,2.769,1.365,6.572,.479,ink,gilt)
  for(const x of [-6.63,5.721])stack(f,x,7.163,-3.14,3,brick)
  for(const k of sides)cross(rear,k*2.611,4.91,4.803,2.637,3.258,render,tile)
  const c=run(1359.58,527.59,1354.91,528.41)
  shell(c,5.539,3.336,2.451,chalk)
  dormer(c,0,3.239,1.659)
  c.box(-.491,.192,.313,2.418,1.069,.643,brick)
  const centre=face(c,-.491,.543)
  panes(centre,0,1.585,1.421,1.653,3)
  for(const k of sides)panes(face(c,-.491+k*1.017,.283,k*.757),0,1.585,.646,1.647,1)
  door(c,1.523,1.003,2.301,pine)
  c.box(-.491,2.548,.418,2.849,.172,.918,slate)
  walk(s,1357.9,521.72,1376.4,520.53,7.486,'#938979')
  walk(s,1366.18,534.91,1365.63,541.11,14.592,'#a59276')
  for(const [x,z,h] of [[1362.82,521.47,6.22],[1373.01,519.94,6.78]])tree(s,...world(x,z),h)
  const sign=run(1371.78,518.78,1371.28,518.71)
  sign.box(0,1.919,0,.17,4.981,.18,ink)
  sign.box(.77,4.229,0,1.809,.134,.166,oak)
  sign.beam(0,3.592,0,.762,4.247,0,.109,ink)
  sign.box(.871,3.433,0,1.153,1.314,.126,ink)
  for(const j of sides){
    const side=placed(sign,.87,j*.077,j<0?pi:0,3.433)
    side.sign('BLACK HORSE',0,-.436,.014,1.131,.261,ink,gilt)
    side.ball(0,.069,0,.393,.157,.053,cream)
    side.beam(.211,.103,0,.328,.379,0,.151,cream)
    side.ball(.391,.372,0,.147,.08,.055,cream)
    for(const k of sides)side.beam(k*.198,.053,0,k*.265,-.227,0,.053,cream)
  }
  sign.obstacle(0,0,.171,.179)
}

function clements(){
  // The numbers increase westwards, closing on Savage's corner shop.
  row([1357.56,515.91],[
    [1344.91,514.22,8.511,5.662,2.478,brick,4,'RICHARD HATTON','boots',ink,'dormer'],
    [1340.18,513.79,7.556,5.537,2.18,rubble,1,'E. WHITFORD','cloth',pine],
    [1332.84,512.61,7.466,5.508,2.268,render,2,'J. PHILLIPS','bread',blue],
    [1325.91,511.91,8.98,5.437,2.21,buff,2,'W. TRUEMAN','beer',wine],
    [1320.23,511.21,8.641,6.271,2.371,brick,2,'C. RIPPINGTON','iron',pine],
    [1315.26,510.52,8.58,7.067,2.74,brick,1],
    [1311.77,510.04,8.979,7.364,2.407,chalk,1,'E. UNDERHILL','bread',pine]
  ])
  // Nos 89-94, NHLE 1047127. Three plastered storeys, changing from
  // one to two upper sashes and with shop fronts at 89, 93 and 94.
  row([1465.94,499.32],[
    [1458.34,501.26,9.163,8.411,2.752,buff,2,'OXFORD CO-OPERATIVE','bread',pine,'band'],
    [1453.79,502.24,7.841,7.781,2.07,red,1],
    [1449.57,503.42,6.861,7.793,1.894,chalk,1,'F. VALTERS & CO','papers',wine],
    [1444.19,504.71,7.767,7.825,1.931,render,1],
    [1439.61,505.92,6.741,7.867,1.907,grey,1],
    [1434.06,507.28,7.685,7.893,1.936,chalk,1],
    [1427.54,509.02,8.379,7.914,1.878,render,2,'E. CROSS','bread',ink],
    [1421.33,510.72,8.462,7.859,1.913,chalk,2,'J. HAWES','fruit',pine,'',1],
    [1416.48,512.14,7.253,8.63,2.159,brick,1],
    [1410.93,513.54,7.817,8.612,2.097,buff,2],
    [1405.78,514.74,10.581,8.688,2.424,buff,2,'J. GRANT','cloth',blue],
    [1396.63,517.16,8.141,8.726,2.431,brick,3,'CITY TECHNICAL SCHOOL','papers',ink,'band'],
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
    [1417.42,569.37,1417.47,601.42],[1437.24,580.4,1436.47,617.84],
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

// Individual terraces on the straight sections. Front garden walls
// have a break for each doorway. The returns follow the back plot angle.
function terrace(a,b,A,B,count,depth,h,colors,length,porches=false){
  const f=run(a,b,A,B)
  const w=f.w/count
  for(let i=0;i<count;i++){
    const x=w*(i+.5-count/2),hand=i%2?-1:1
    const c=colors[i%colors.length],eave=h+Math.floor(i/4)*.083
    const t=run(...f.point(x-w/2,0),...f.point(x+w/2,0))
    const rear=shell(t,depth,eave,depth*.293,c)
    const u=hand*(w/2-.858)
    door(t,u,.889,2.145,i%3?pine:wine)
    sash(t,-hand*.726,1.523,1.422,1.572)
    sash(t,0,eave-1.314,1.376,1.522)
    panes(rear,0,eave-1.329,1.026,1.298,2)
    if(i%2===0)stack(t,w/2-.047,eave+depth*.293-.699,-depth*.5,3,brick)
    if(porches){
      t.box(u,2.561,.216,1.43,.149,.661,stone)
      t.box(-hand*.726,2.418,.105,1.769,.124,.277,ash)
    }
    if(i%3!==0){
      const wing=face(t,hand*.037,-depth-1.84,hand*pi/2)
      wing.w=3.771
      shell(wing,Math.min(2.611,w*.478),3.561,1.323,c,tile)
    }
    if(length>0)wall(...f.point(x-w/2,-depth),...f.point(x-w/2,-length),1.322,rubble)
    if(length>10){
      t.box(-hand*.689,.235,1.916,w-1.462,1.272,.243,brick)
      t.box(-hand*.689,.917,1.916,w-1.405,.139,.313,stone)
      t.obstacle(-hand*.689,1.916,w-1.461,.243)
    }
  }
}
function williamAndAlma(){
  terrace(1450.43,582.73,1446.84,564.86,4,6.632,5.235,[brick,red,stone,render],15.09)
  terrace(1446.74,563.32,1441.86,540.84,5,7.277,5.511,[brick,brick,rubble,brick,buff],20.28)
  terrace(1458.62,548.12,1471.82,613.89,14,7.058,5.668,[render,buff,brick,brick,red,brick],21.76,true)
  terrace(1510.63,551.19,1509.5,534.77,4,7.416,5.18,[red,brick],19.13)
  terrace(1519.09,613.01,1513.53,558.56,12,7.362,5.662,[red,brick,render,brick,stone],21.8)
  terrace(1526.69,533.81,1529.36,562.42,6,7.09,5.546,[render,brick,brick,rubble],23.74,true)
  terrace(1530.41,571.11,1531.45,581.23,2,8.09,5.427,[red,red],22.63)
  terrace(1532.07,588.56,1537.68,625.47,8,7.214,5.333,[brick,red,render,brick],20.41,true)
}
export function plainEast(s){
  plain()
  cowley()
  blackHorse(s)
  clements()
  stoneAlms(s)
  yards(s)
  williamAndAlma()
}
