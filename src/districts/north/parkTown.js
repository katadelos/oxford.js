import {parkTownVilla} from './parkTownVillas.js'
import {retain,placed} from '../../core/placement.js'
import {crescentHouse} from './parkTownCrescents.js'
import {oval as gardenOval,path,lawn,gravel} from '../../landscape/cover.js'
import {banburyNorth,manorRoads} from '../../survey/manorRoads.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {world,angle} from '../../survey/southRoads.js'
import {face,run,sash,door,shell,passage,arch,pitch,trim,cream,brick,slate,oak,iron,sides,pi} from '../../architecture/range.js'
import {lamp} from '../central/pavement.js'

// Park Town, c.1910. Registered to OS 25-inch, checked against the 1876
// 1:500 extract in 16 Park Town Heritage Impact Assessment pp.7–10.
// The Bellmouth, Crescent and Terrace gardens have three different plans.
// The western fork south of the green is already traced in manorRoads.
const axis=-.393
function oval(t,w=36.4,d=17.74){
  const a=w*Math.cos(t),b=d*Math.sin(t)
  return [248.86+a*Math.cos(axis)-b*Math.sin(axis),-1299.78+a*Math.sin(axis)+b*Math.cos(axis)]
}
const circuit=Array.from({length:49},(_,i)=>oval(i*pi/24,41.1,22.61))
export const parkTownRoads=[
  [[[74,-1267],[85,-1263],[98,-1254],[110,-1249],[121.5,-1246.5]],6.76,false],
  [[[214.5,-1284],circuit[24]],7,false],
  [circuit,5.93,false],
  [[circuit[0],[312,-1326],[345,-1340.5]],7,false],
  [[[345,-1340.5],[334,-1366],[332,-1375.5],[334.5,-1378.5],[338.2,-1378.6],
    [346,-1374],[354,-1367.7],[360.2,-1360.5],[365,-1350.4],[368,-1339],
    [368.7,-1327],[367.2,-1315],[365,-1309.5],[361.4,-1308.3],[358,-1311.7],[345,-1340.5]],5.26,false],
  [[[345,-1340.5],[365,-1350.4],[384,-1357.72],[394,-1361.6]],1.96,false],
  // Rear service lanes to the Crescent.
  [[[208,-1282],[223,-1246],[232,-1236],[238,-1236],[302,-1263],[307,-1267],[291,-1302],[285,-1315]],3.11,false],
  [[[212,-1297],[203,-1303],[191,-1332],[193,-1336],[276,-1370],[287,-1347],[298,-1319]],3.04,false],
  [[[56,-1352],[77,-1356],[94,-1361],[116,-1368],[155,-1386],[194,-1410],[224,-1424],
    [270,-1442],[308,-1456],[348,-1469],[396,-1487],[426,-1499],[443,-1517],[455,-1540]],7.72,false],
  [[[194,-1410],[184,-1454],[178,-1490],[175,-1518],[175,-1540]],7.03,false],
  [[[348,-1469],[335,-1504],[320,-1540]],7.25,false],
  [[[348,-1469],[369,-1420],[394,-1361.6],[418,-1309],[443,-1269],[456,-1237]],3.26,false]
]
export const parkTownViews=[
  ['Park Town',210.8,-1283.6,27,1.7,10],
  ['South Crescent',259,-1285,211,1.7,18],
  ['Park Town gardens',229,-1292,68,1.7,5],
  ['The Terrace',348,-1342,68,1.7,11],
  ['Park Town back lane',241,-1237.3,67,1.7,6],
  ['Park Town villas',135,-1253,345,1.7,11],
  ['Bardwell Road',188,-1406,61,1.7,9],
  ['Park Town from above',291,-1121,347,149,-40],
  ['Park Town plan',247,-1301,0,410,-89.95]
]
const render='#d9c8aa',buff='#b8956c',tile='#774e40'

// Surveyed party wall intersections, from left to right as seen from
// the green. Let each house turn a few degrees at the party wall.
const northern=[[209.44,-1306.61],[214.21,-1311.4],[218.65,-1315.31],[224.13,-1319.31],
  [229.31,-1322.84],[234.73,-1325.36],[241.11,-1327.58],[248.11,-1329.54],
  [254.34,-1330.71],[260.18,-1331.01],[266.72,-1331.26],[273.46,-1331.73]]
const southern=[[287.56,-1292.86],[283.41,-1288.54],[278.43,-1284.48],[273.93,-1280.48],
  [268.84,-1276.83],[262.87,-1273.84],[256.04,-1270.89],[249.15,-1269.26],
  [243.52,-1267.91],[237.5,-1267.46],[230.72,-1267.16],[224.12,-1267.59]]
const eastern=[[339.26,-1383.41],[344.14,-1380.67],[348.51,-1377.69],[353.15,-1374.65],
  [357.47,-1371.44],[361.21,-1367.53],[364.56,-1363.6],[367.5,-1359.1],[370.09,-1354.58],
  [372.17,-1349.97],[373.93,-1345.12],[374.96,-1339.79],[375.52,-1334.64],[375.68,-1329.17],
  [375.28,-1324.12],[374.55,-1318.84],[373.43,-1313.84],[371.67,-1309.12]]

function rail(f,x,z,w,h=1.1){
  for(const y of [.17,h-.17])f.box(x,y,z,w,.045,.049,iron)
  const n=Math.round(w/.171),bars=retain(f,'crescent-rail')
  for(let i=0;i<=n;i++){
    const u=x+(i/n-.5)*w
    bars.box(u,h/2-.061,z,i%6?.028:.057,h+.13,.04,iron)
    if(!(i%6))f.ball(u,h+.037,z,.062,.073,.062,iron)
  }
}
// Compare front and brick rear of no.16, HIA p.10, and the Park Town
// group description reproduced in the 29 Park Town HIA (Oct 2024) p.9.
// Lower yellow-brick end terrace with its dated open arch. EA 1 m DSM
// minus DTM gives ridges of 13–14 m and c.12.4 m respectively.
// Street View, March 2026 at (249,-1277), (239,-1320), (366,-1349).
// Shared tripartite lower windows and rustication. The Terrace has a
// low pavement wall and short attic lights under the eaves.
function row(points,east=false){
  // The continuous strings govern the datum across each run. Grade the
  // bottom riser at each house and keep the freestanding arch on its own.
  const frames=points.slice(1).map((end,i)=>run(...points[i],...end))
  const angle=j=>-frames[j].yaw
  for(const [i,frame] of frames.entries()){
    const datum=frames[east?(i<8?4:i===8?8:12):5].datum
    const f=placed(frame,0,0,0,datum-frame.datum),w=f.w=frame.w,d=east?10.17:10.04
    const k=(east&&i>8?-1:1)*(i%2?1:-1)
    if(east&&i===8){
      // Freestanding opening, lettering and lamp, C. Hilton Geograph
      // 5479925 (2017). The road continues on foot through the back lane.
      passage(f,1.196,4.62,1.341,2.329,1.162,render)
      for(const p of [f,face(f,0,-1.196,pi)]){
        arch(p,0,2.329,1.378,1.199,.185,.098,cream)
        p.box(0,4.613,.116,w+.092,.136,.392,trim)
        p.box(0,4.987,.05,2.844,.671,.229,render)
        p.gable(0,5.322,.05,.228,.354,2.855,render,pi/2)
        for(const k of sides){
          p.beam(0,5.674,.052,k*1.453,5.336,.052,.127,trim)
          for(let j=0;j<8;j++)p.box(k*(w/2+1.44)/2,.141+.297*j,.139,w/2-1.43,.268,.133,trim)
          p.cyl(k*1.719,4.971,.045,.309,.309,.26,trim,12,0,pi/2)
          p.cyl(k*1.719,4.971,.167,.189,.189,.067,buff,12,0,pi/2)
        }
        p.sign('THE TERRACE',0,5.079,.177,2.339,.32,render,'#675849')
        p.sign('1855',0,5.386,.177,.489,.137,render,'#675849')
      }
      f.beam(0,3.631,.203,0,4.054,.594,.051,iron)
      f.cyl(0,4.377,.594,.242,.149,.507,{gas:'#ffe3af'},4)
      f.cyl(0,4.714,.594,.039,.298,.185,iron,4)
      f.cyl(0,4.095,.594,.189,.085,.107,iron,4)
      continue
    }
    const left=i===0||east&&i===9?0:d*Math.tan((angle(i)-angle(i-1))/2)
    const right=i===points.length-2||east&&i===7?0:d*Math.tan((angle(i+1)-angle(i))/2)
    const range=east?'terrace':points===northern?'north':'south'
    const stair=!east&&i%2===0
    const outshot=(points===northern&&i===3)||(points===southern&&[1,2,6].includes(i))||(east&&[5,11,12].includes(i))
    const {model,back}=crescentHouse(f,range+'-'+(i+1),east,left,right,rail,stair,outshot?k:0)
    if(stair){
      const side=model.elevation('stair',face(back,Math.min(w*.37,back.w/2-.879),.644),{
        width:1.73,base:-.52,top:10.676,skin:true,wall:brick})
      side.box(0,5.113,-.402,side.w,11.11,.484,brick)
      side.box(0,10.707,-.31,1.894,.122,.97,slate)
      for(const y of [1.64,4.71,8.073])side.opening({id:'landing-'+y,kind:'sash',x:0,y,width:.664,height:1.16,lights:2,rows:4})
    }
    if(outshot){
      const shed=face(back,k*1.34,2.38)
      shed.w=2.68
      shell(shed,2.43,3.22,.93,brick)
      door(face(shed,k*1.34,-1.21,k*pi/2),0,.857,2.01)
      sash(shed,0,2.07,1.16,1.49)
    }
  }
}

// Three gardens drawn from the 1876 inset. The central walk, cross paths
// and perimeter planting are shown there. Plant sizes and species inferred.
function gardens(g){
  gardenOval(248.86,-1299.78,36.4,17.74,axis,lawn)
  gardenOval(248.86,-1299.78,33.66,14.97,axis,gravel,.925)
  gardenOval(248.86,-1299.78,5.71,5.71,axis,gravel)
  gardenOval(248.86,-1299.78,3.44,3.44,axis,{...lawn,priority:21})
  for(const k of sides)for(const j of sides){
    const [a,b]=oval(j*.766,k*18.67,k*7.61)
    const t=axis+j*.376
    path(sides.map(d=>[a+10*d*Math.cos(t),b+10*d*Math.sin(t)]),1.27)
  }
  for(let i=0;i<48;i++){
    const a=i*pi/24
    if(i%24===0)continue
    const s=run(...oval(a),...oval(a+pi/24))
    rail(s,0,0,s.w)
    s.obstacle(0,0,s.w,.102)
    const [x,z]=world(...oval(a,34.84,16.06))
    s.box(0,.446,.43,s.w+.045,1.437,.679,'#52653c')
    if(i%4===1)tree(g,x,z,10.2+i%7)
    else g.ball(x,.544,z,1.72,1.3,1.77,i%3?'#4b673c':'#597341')
  }
  for(let j=0;j<16;j++){
    const t=j*pi/8,[x,z]=world(...oval(t,2.55,2.55))
    g.ball(x,.452,z,.688,.478,.688,'#62743c')
    g.ball(x,.937,z,.37,.128,.39,j%2?'#c88683':'#f4dfa4')
  }
  for(const [x,z,w,d,b] of [[96,-1230,7.56,18.32,-.168],[350,-1360,4.81,12.8,-.562],[360,-1333,4.83,13.3,-.22]]){
    gardenOval(x,z,w,d,b,lawn)
    // June 2026 Street View from Banbury Road (85,-1242), high
    // conifers flanking the Bellmouth. Plant age and species inferred.
    for(const k of [-.64,-.15,.61])tree(g,...world(x-d*k*Math.sin(b),z+d*k*Math.cos(b)),(x===96?16:10)+k*2,0,x===96)
    for(let j=0;j<32;j++){
      const t=j*pi/16,u=(w-.72)*Math.cos(t),v=(d-.82)*Math.sin(t)
      const [X,Z]=world(x+u*Math.cos(b)-v*Math.sin(b),z+u*Math.sin(b)+v*Math.cos(b))
      g.ball(X,.57,Z,1.33,.86+j%3*.17,1.46,j%3?'#4b623a':'#5c703f')
    }
  }
  for(const p of [[111,-1251],[210,-1276],[278,-1321],[350,-1338],[201,-1419]])lamp(p)
}

// The villas are set out by the centre and bearing of the individual
// main blocks on the OS, with the wings on their own footprints. Italianate
// pairs have shallow slate roofs. The Bardwell red-brick plots follow
// the later steep gables visible on the Earth plan and both obliques.
// Clip each entrance walk at the mapped street edge. Start on the
// actual door axis, retaining setbacks across the fork and the bends.
const streets=[banburyNorth,manorRoads.at(-1),...parkTownRoads.filter(([,w])=>w>5)]
function driveway(g,f,x,yaw,step,k,c){
  const [a,b]=f.point(x,0),dx=-Math.sin(yaw),dz=Math.cos(yaw)
  let length=Infinity,gate
  for(const [line,width] of streets)for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],X=line[i][0]-u,Z=line[i][1]-v
    const det=dx*Z-dz*X
    if(Math.abs(det)<.001)continue
    const t=((u-a)*dz-(v-b)*dx)/det
    const d=((u-a)*Z-(v-b)*X)/det
    if(t<0||t>1||d<=0)continue
    const cross=Math.abs(det)/Math.hypot(X,Z)
    const edge=d-width*.5/cross
    if(edge<length){
      length=edge
      // Behind both flags and kerb, including the projecting pier cap.
      gate=edge-2.357/cross
    }
  }
  if(length<1.6||length>40)return
  const [X,Z]=world(...f.point(x,length/2))
  g.box(X,-.081,Z,1.984,.246,length,'#b9a889',-angle-yaw)
  if(gate<1.963)return
  for(const j of sides){
    const u=x+j*1.252
    const [U,V]=world(...f.point(u,gate))
    g.box(U,.438,V,.397,2.11,.397,c,-angle-yaw)
    g.box(U,1.523,V,.53,.147,.53,trim,-angle-yaw)
    const w=(j===k?.224:.776)*step-1.5
    if(w<.36)continue
    const [P,Q]=world(...f.point(u+j*w/2,gate))
    g.box(P,-.144,Q,w,1.17,.28,c,-angle-yaw)
    g.box(P,.456,Q,w+.096,.099,.342,trim,-angle-yaw)
    g.box(P,.856,Q,w,.822,.393,'#57613d',-angle-yaw)
  }
  if(gate>4.14){
    const [A,B]=world(...f.point(x-k*step*.42,gate-1.73))
    g.ball(A,.748,B,1.543,1.141,1.342,'#626e48')
    if(length>10)tree(g,A,B,6.61+step*.259)
  }
}

function villa(g,a,b,yaw,w,d,h,style=0,paired=false){
  parkTownVilla(g,a,b,yaw,w,d,h,style,paired,driveway)
}

function parkVillas(g){
  for(const [x,y,w,d] of [[121,-1190,12,11],[137,-1213,10.68,11.5],[155,-1230,11.34,11.25],
    [180,-1245,13.61,11.94],[196,-1250,12.64,11.97],[211,-1255,11.8,11.79],
    // Two party lines on the 25-inch between the green and the
    // Clarendon return. The last strip against the return is a yard.
    [307.79,-1297.89,15.84,10.8],[327.41,-1306.41,16.12,11.1]])
    villa(g,x,y,pi+axis,w,d,10.11,0,w>15)
  // The former Clarendon plot at the SE turn folds back twice to
  // the boundary. Follow both legs of the 25-inch footprint.
  for(const [a,b,A,B,d,h] of [[359.38,-1291.42,352.06,-1309.52,4.86,6.33],
    [348.04,-1286.67,355.21,-1289.68,5.46,5.74],[347.36,-1298.89,341.72,-1296.57,5.97,5.74],
    [319,-1363,328,-1366.7,4.81,4.42]]){
    const f=run(a,b,A,B)
    const rear=shell(f,d,h,1.84,buff)
    for(const side of [f,rear])for(let i=1.44;i<f.w;i+=3.183){
      sash(side,i-f.w/2,1.66,1.173,1.584,2)
      if(h>5)sash(side,i-f.w/2,4.366,1.057,1.363,2)
    }
  }
  for(const [x,y,w,d] of [[102,-1283,12.2,14.5],[134,-1277,11.7,11.54],[164,-1292,12.39,11.8],
    [177,-1299,11.19,10.8],[192,-1303,10.89,11.94],[289,-1343.5,18.01,10.58],
    [317,-1354,18.38,10.48],[313.5,-1384,11.36,9.19]])
    villa(g,x,y,axis,w,d,10.41,0,w>16)
  for(const [x,y,w,d] of [[127,-1167,20.93,14.69],[92,-1310,14,11.9],[89,-1331,13.7,12.8],
    [81,-1381,13.7,13.9],[76,-1405,14.47,12.25],[71,-1444,17.4,12.79],[67,-1478,12.39,13],
    [65,-1498,14.38,13.71],[64,-1519,12.72,13.68]])
    villa(g,x,y,1.439,w,d,10.16,1,w>16)
}

function bardwell(g){
  // North Oxford conservation area appraisal p.16, 1890s development.
  // Rear wings, brick colours and window subdivisions are estimates.
  for(const [x,y,w,d] of [[165,-1365,20.61,11.27],[188,-1375,21.47,11.38],[205,-1387,19,14.6],
    [230,-1399,22.1,11.76],[255,-1406,12.69,13.48],[276,-1416,20.91,13.91],
    [304,-1427,17.21,13.57],[323,-1436,18.96,12.34],[344,-1445,18.68,11.13]])
    villa(g,x,y,pi+(x<215?-.481:-.382),w,d,8.83,2,w>16)
  for(const [x,y,w,d] of [[145,-1413,16.6,14.41],[211,-1453,17.39,14.74],[234,-1460,23.73,11.64],
    [261,-1465,18.33,13.18],[277,-1473,10.62,13.13],[295,-1480,19.67,18.33],[316,-1486,20.09,12.74],
    [359,-1507,18.42,14.74],[394,-1513,11.79,13.2]])
    villa(g,x,y,-.342,w,d,8.946,x%2?2:3,w>17)
  for(const [x,y,w] of [[159,-1470,19.4],[155,-1498,24.92],[151,-1528,14.42]])
    villa(g,x,y,-1.69,w,14,9.18,2,w>18)
  villa(g,198,-1517,1.414,14.26,12.88,9.74,2)
  villa(g,201,-1533,1.346,11.52,15.38,9.11,2)
  villa(g,151,-1544,-1.706,10.46,14.65,8.44,3)
  villa(g,296,-1528,-1.91,22.28,13.06,9.31,2,true)
  villa(g,342,-1546,1.198,16.48,11.07,8.86,2)
  villa(g,358,-1498,pi-.37,16.51,7.18,7.12,2)
  // Service entrance west of Bardwell. The two attached Bardwell
  // returns are set out with the villas to share their back wall.
  {
    const f=run(110,-1398,113,-1387)
    const rear=shell(f,5.04,5.16,2.48,brick,tile)
    for(const side of [f,rear])for(const k of sides)sash(side,k*f.w*.231,3.91,1.04,1.51)
    door(f,0,1.41,2.24)
  }
  // Dragon School, Oxfordshire Buildings Index, Bardwell Road (1894
  // onwards). School and wings from the OS, elevations provisional.
  villa(g,389,-1440,pi-.356,24.41,19.82,9.75,2,true)
  for(const [x,y,w,d,a] of [[403,-1446,10.57,9.43,-.35],[407,-1476,19.61,7.22,-.33],
    [429,-1443,17.49,6.73,1.19],[414,-1358,26.18,9.83,1.17],[450,-1301,17.99,10.41,1.19]]){
    const f=site(0,-d/2,x,y,a)
    f.w=w
    const rear=shell(f,d,5.921,2.33,brick)
    for(const side of [f,rear])for(let i=2;i<w;i+=3.3)sash(side,i-w/2,3.33,1.42,2.63)
  }
}
// The backs of the crescent lots fan out to two lanes. The upper road
// divides the Park Town plots from the much longer Bardwell gardens.
// OS records the divisions, fence materials and hedge heights are inferred.
function plots(g){
  function boundary(p,q,h,brickwork){
    const f=run(...p,...q)
    const w=f.w
    if(brickwork){
      f.box(0,h/2-.44,0,w,h+.88,.248,'#a6674c')
      f.box(0,h,0,w,.098,.304,'#755045')
    }else{
      f.box(0,h/2-.347,0,w,h+.694,.432,'#5a663a')
      f.box(0,h-.158,0,w,.32,.465,'#66713c')
    }
    f.obstacle(0,0,w,.22)
  }
  for(const [p,q] of [
    [[204,-1318],[195,-1334]],[[211,-1325],[202,-1338]],[[220,-1331],[213,-1342]],
    [[229,-1336],[223,-1346]],[[236,-1338],[231,-1349]],[[244,-1340],[239,-1352]],
    [[251,-1342],[247,-1355]],[[259,-1343],[257,-1359]],[[267,-1343],[267,-1363]],
    [[274,-1344],[274,-1366]],[[236,-1255],[236,-1239]],[[246,-1255],[249,-1243]],
    [[254,-1257],[260,-1247]],[[264,-1261],[269,-1252]],[[273,-1265],[280,-1256]],
    [[285,-1271],[291,-1262]],[[293,-1277],[301,-1266]],
    [[94,-1370],[89,-1421]],[[117,-1381],[109,-1471]],
    [[149,-1373],[177,-1313]],[[168,-1355],[184,-1319]],[[182,-1361],[191,-1339]],
    [[202,-1375],[216,-1348]],[[216,-1383],[230,-1354]],[[244,-1395],[256,-1366]],
    [[272,-1397],[281,-1377]],[[308,-1411],[318,-1391]],[[334,-1425],[343,-1402]],
    [[210,-1468],[202,-1496]],[[248,-1476],[238,-1501]],[[280,-1490],[271,-1513]],
    [[312,-1497],[303,-1525]],[[333,-1481],[322,-1509]]
  ])boundary(p,q,1.19,false)
  for(const [p,q] of [
    [[227,-1242],[231,-1238]],
    [[340,-1398],[351,-1415]],[[350,-1392],[366,-1404]],[[362,-1382],[378,-1394]],
    [[372,-1375],[383,-1383]],[[382,-1365],[388,-1369]],[[386,-1348],[395,-1352]],
    [[387,-1338],[400,-1340]],[[387,-1329],[405,-1330]],[[386,-1319],[409,-1316]]
  ])boundary(p,q,1.56,true)
  // At the foot of each garden a gate opens onto the service lane.
  // Wall height, gates and coping after no.16. Keep the two sides of
  // the passage through The Terrace clear all the way to the footpath.
  function gates(a,b,count){
    const f=run(...a,...b),w=f.w/count
    for(let i=0;i<count;i++){
      const u=(i+.5)*w-f.w/2
      for(const k of sides){
        const x=u+k*(w+1.18)/4
        f.box(x,.427,0,(w-1.18)/2,2.304,.29,'#9a6045')
        f.box(x,1.606,0,(w-1.18)/2,.143,.373,'#773e30')
        f.box(u+k*.647,.632,0,.359,2.209,.36,brick)
        f.box(u+k*.647,1.758,0,.425,.115,.425,trim)
      }
      for(let j=-3;j<=3;j++)f.box(u+j*.139,.583,0,.13,1.769,.094,i%3?oak:'#34493e')
      f.obstacle(u,0,w,.29)
    }
  }
  gates([194,-1333],[273,-1366],11)
  gates([238,-1239],[303,-1266],10)
  gates([285,-1298],[301,-1265],2)
  gates([345,-1399],[371,-1410],3)
  gates([371,-1410],[391,-1363],6)
  gates([393,-1359],[412,-1314],6)
  gates([412,-1314],[381,-1300],3)

  // Joint boundaries of the long Norham and Park Town gardens and
  // divisions above the Bardwell road. Avoid the two Crescent alleys.
  for(const chain of [
    [[108,-1184],[147,-1199],[207,-1224],[231,-1235]],
    [[235,-1232],[309,-1262],[381,-1293],[416,-1308]],
    [[139,-1244],[151,-1221],[165,-1207]],
    [[171,-1258],[183,-1228],[187,-1217]],
    [[183,-1237],[194,-1220]],[[203,-1246],[211,-1227]],
    [[217,-1258],[225,-1234]],[[318,-1291],[326,-1270]],
    [[337,-1301],[347,-1279]],[[369,-1304],[375,-1292]],
    [[103,-1296],[154,-1318],[190,-1332]],
    [[148,-1266],[130,-1308]],[[160,-1284],[147,-1315]],
    [[184,-1279],[166,-1323]],[[199,-1287],[185,-1330]],
    [[278,-1368],[344,-1397]],[[281,-1366],[293,-1350]],
    [[301,-1375],[308,-1360]],[[321,-1380],[325,-1371]],
    [[128,-1342],[191,-1369]],[[102,-1302],[85,-1348]],
    [[117,-1381],[91,-1377]],[[147,-1388],[123,-1426]],
    [[228,-1500],[241,-1450]],[[247,-1513],[257,-1483]],[[275,-1519],[287,-1491]],
    [[189,-1501],[234,-1513],[284,-1526]],[[243,-1466],[234,-1497]],
    [[285,-1441],[301,-1401]],[[332,-1455],[336,-1449]],
    [[355,-1453],[374,-1414]],[[365,-1459],[383,-1417],[440,-1440]],
    [[403,-1373],[445,-1393]],[[419,-1315],[458,-1335]]
  ])for(let i=1;i<chain.length;i++)boundary(chain[i-1],chain[i],1.42,false)

  // Rows and clumps on the 1876 plan. The Earth canopy is a guide
  // to scale only. Small kitchen plots in the gaps are conjectural.
  for(const [a,b,h] of [
    [202,-1280,14],[202,-1296,12],[286,-1320,12],[108,-1263,13],[118,-1276,10],[123,-1287,15],[146,-1297,11],
    [153,-1275,12],[161,-1306,13],[171,-1282,10],[187,-1287,12],
    [194,-1319,14],[201,-1308,8],[207,-1330,9],[224,-1339,8],
    [243,-1346,9],[270,-1350,12],[290,-1360,10],
    [291,-1326,11],[309,-1333,13],[331,-1346,11],[337,-1376,12],
    [348,-1394,10],[368,-1401,13],[378,-1385,14],[385,-1367,9],
    [399,-1331,14],[405,-1318,9],[385,-1307,12],[373,-1301,8],
    [323,-1321,12],[316,-1281,13],[337,-1285,9],[356,-1281,13],
    [292,-1270,9],[272,-1259,7],[249,-1251,9],[230,-1252,8],
    [204,-1232,10],[187,-1226,13],[168,-1214,11],[144,-1205,9],
    [116,-1209,13],[128,-1226,9],[148,-1240,11],[169,-1251,10],
    [180,-1257,12],[197,-1267,11],[212,-1268,10],[101,-1323,13],
    [123,-1359,13],[157,-1375,10],[193,-1387,10],[223,-1411,12],
    [254,-1422,13],[292,-1437,10],[314,-1446,11],[343,-1458,10],
    [364,-1466,13],[400,-1479,11],[423,-1480,14],[397,-1418,11],
    [407,-1391,12],[428,-1364,14],[438,-1338,12],[465,-1317,12]
  ])tree(g,...world(a,b),h)
  for(const [a,b,A,B] of [[194,-1333,273,-1366],[238,-1239,303,-1266],[371,-1410,391,-1363],
    [393,-1359,412,-1314],[103,-1296,190,-1332],[309,-1262,381,-1293]]){
    const n=Math.floor(Math.hypot(A-a,B-b)/1.41)
    for(let j=1;j<n;j++){
      if(j%7<2)continue
      const t=j/n,[x,z]=world(a+t*(A-a)+.68,b+t*(B-b)+.54)
      g.ball(x,1.02,z,.96,1.02+j%4*.17,1.03,j%3?'#516239':'#617542')
    }
  }
}

// Service buildings, garden glass and the eastern playing-field edge.
// 25-inch OS hatching distinguishes glass. Roofs and openings inferred.
function gardenRanges(){
  for(const [a,b,A,B,d,h,glass] of [
    [133,-1330,144,-1335,4.76,3.11,true],[144,-1335,156,-1340,4.09,2.64,true],
    [137,-1320,148,-1325,4.66,3.06],[164,-1323,170,-1326,5.09,3.12],
    [176,-1328,184,-1331,4.19,3.26],[202,-1334,213,-1339,2.97,2.54,true],
    [273,-1368,277,-1369.5,3.33,2.16],[294,-1383,304,-1387,2.83,2.27],
    [213,-1229,221,-1232,3.46,2.74],[221,-1232,228,-1235,3.36,2.63,true],
    [171,-1240,178,-1243,6.06,2.48,true],[174,-1208,180,-1211,10.81,3.24],
    [217,-1222,220,-1223,5.42,2.38],[286,-1251.2,283,-1250.1,2.36,2.41,true],
    // Small detached range on the party wall behind the eastern
    // Bardwell plot. The use of this unhatched outline is uncertain.
    [389.66,-1520.56,393.51,-1522.21,2.65,2.41],
    [195,-1494,207,-1499,5.4,3.71],[343,-1400,352,-1404,3.37,2.31],
    [375,-1416,391,-1422,6.14,3.83],[416,-1425,424,-1428,5.63,3.4],
    [397,-1363,402,-1365,7.71,3.32],[424,-1344,429,-1346,8.51,3.61]
  ]){
    const f=run(a,b,A,B)
    if(glass){
      f.box(0,.11,-d/2,f.w,1.21,d,brick)
      f.box(0,h/2,-d/2,f.w,h,d,'#758985')
      f.block(0,-d/2,f.w,d)
      pitch(f,0,h,-d/2,f.w,d,1.13,'#98aba7','#809699')
      const count=Math.ceil(f.w/.97)
      for(let j=0;j<=count;j++)for(const k of sides){
        const x=f.w*(j/count-.5),z=(k-1)*d/2
        f.box(x,h*.54,z,.059,h,.081,trim)
        f.beam(x,h+.073,z,x,h+1.22,-d/2,.078,trim)
      }
    }else{
      const rear=shell(f,d,h,1.3,buff)
      door(f,0,1.36,2.17)
      if(f.w>6)for(const k of sides)sash(f,k*f.w*.317,1.62,1.19,1.04)
      sash(rear,0,h*.575,1.19,1.13)
    }
  }
}

export function parkTown(g){
  gardenRanges()
  plots(g)
  row(northern)
  row(southern)
  row(eastern,true)
  gardens(g)
  parkVillas(g)
  bardwell(g)
}
