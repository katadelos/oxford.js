import {parcel,path,gravel,pasture,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {run,face,opening,stack,door,arch,pediment,pi,sides,trim,iron,slate,oak,pane} from '../central/highSouthStone.js'
import {house,outbuilding,sash,shell,bay,sign,gable,boundary,brick,red,buff,lime,green,stone} from '../east/oldHeadingtonFabric.js'
import {frontage} from '../george/georgeSE.js'
import {abBathNorth} from './abBathNorth.js'

// Berkshire OS 25-inch SU 49 97, Bath Street and Broad Street c.1910.
// EA 1m DSM less DTM for surviving ridge groups. AAAHS, Abingdon, Yes I
// Remember When, pp.5,11–12, recalls the later order of trades, not the
// exact occupants here. Shop fittings, yard elevations and the lost
// buildings either side of Broad St are interpretations of the plots.
export const abBathViews=[
  ['Abingdon Bath Street',-1374,9411,358,7,1.65],
  ['Stratton House',-1369,9286,272,9,1.65],
  ['Abingdon Broad Street',-1276,9274,263,6,1.65],
  ['Horse and Jockey',-1432,9214,16,9,1.65],
  ['Abingdon Cottage Hospital',-1455,9192,287,5,1.65],
  ['Fitzharris House',-1393,9014,68,8,1.65],
  ['Fitzharris Farm',-1617,8509,300,6,1.65]
]

const tile='#835343',claret='#632d31',blue='#263949'
function shop(f,name,trade,c,x=0){
  frontage(f,[-f.w/2+.11,0],[f.w/2-.11,0]).shop(name,trade,c,x)
}
function dormer(f,x,h,w=1.58,flat=false){
  const p=face(f,x,-.84)
  p.box(0,h+.68,-.86,w,1.34,1.8,lime)
  opening(face(p,0,.057),0,h+.74,w-.46,.89,2)
  if(flat)p.box(0,h+1.43,-.84,w+.31,.17,2.14,slate)
  else gable(p,0,w,h+1.35,.84,lime,2.2)
}

// The Square from the SW, Edwardian Postcards of Abingdon, postmark
// 26 April 1908, branch bank on the Town Council's 2 and 3 The Square,
// and the corner shop of J.G.T. West. The photograph shows the trees,
// turned gables, overhanging bay, Gothic doorway and tailoring display.
function square(){
  parcel([[-1410,9418],[-1402,9409],[-1374,9401],[-1368,9408],[-1376,9435],[-1410,9435]],gravel)
  const f=run(-1402,9413.6,-1385,9409.5)
  shell(f,9.2,9,2.13,brick,tile,true)
  for(const x of [-5.7,-2.85,0,2.85,5.7]){
    if(x===0)door(f,x,1.25,2.9,oak)
    else sash(f,x,1.94,1.25,2.09)
    sash(f,x,4.72,1.28,2.15)
    sash(f,x,7.64,1.19,1.51)
    f.box(x,3.66,.26,1.8,.17,.61,trim)
    for(let i=-4;i<=4;i++)f.box(x+i*.18,4,.53,.038,.75,.042,iron)
    f.box(x,4.36,.53,1.74,.064,.064,iron)
  }
  for(const y of [3.28,6.06,8.85,9.54])f.box(0,y,.086,f.w+.12,.2,.27,trim)
  f.box(0,9.25,-.09,f.w,.56,.36,brick)
  for(const k of sides)stack(f,k*6.15,10.4,-4.6,4,red)
  sign(f,'GILLETT & CO',4.68,3.06)

  // A pair of intersecting fronts with the shop entrance on the splay.
  const a=run(-1385,9409.5,-1376,9406),b=run(-1373.8,9402.2,-1371.1,9387.2)
  for(const [g,n] of [[a,1],[b,2]]){
    shell(g,g===a?9:8,7.21,2.43,red,slate)
    for(let i=0;i<n;i++){
      const w=g.w/n,x=w*(i+.5-n*.5)
      gable(g,x,w-.15,7.19,3.21,brick,4.5)
      opening(g,x,8.09,1.39,1.34,2)
      g.box(x,7.24,.13,w,.23,.22,trim)
      for(const k of sides)g.beam(x+k*w*.41,7.2,.25,x,10.2,.25,.14,lime)
      const p=face(g,x,.01)
      p.box(0,5.04,.47,3.68,2.83,1,red)
      opening(face(p,0,1),0,5.07,3.21,1.96,4)
      for(const k of sides){
        opening(face(p,k*1.84,.52,k*pi/2),0,5.07,.58,1.97,1)
        p.box(0,5.04+k*1.34,.56,3.92,.17,1.21,trim)
      }
      stack(g,x,9.09,-4.02,3,red)
    }
    shop(g,g===a?'TAILORING':'OUTFITTERS','cloth',claret)
  }
  const corner=run(-1376,9406,-1373.8,9402.2)
  shell(corner,3.2,6.91,1.62,buff,slate,true)
  arch(corner,0,2.13,.96,1.12,.22,.27,buff)
  door(corner,0,1.23,2.74)
  sash(corner,0,4.97,1.71,2.12)
}

// Two-window chequered brick no.8, stucco nos.16/18 with paired
// gabled dormers and the two shops with a parapet and grouped stacks
// at nos.42/44. NHLE 1048922, 1368290, 1048923.
function west(){
  for(const [a,b,A,B,d,h,r,c,n,label,goods,paint] of [
    [-1371.1,9387.2,-1370,9378.9,7.75,5.93,2.43,brick,2,'WATCHMAKER','clock',green],
    [-1370,9378.9,-1369.25,9373.6,7.19,6.68,2.19,lime,2,'STATIONERY','books',blue],
    [-1369.25,9373.6,-1368.68,9366,7.2,5.82,2.42,brick,2,'BOOTS & SHOES','boots',claret],
    [-1368.6,9361,-1368.6,9350,7.03,5.73,2.65,lime,2,'TAILOR','cloth',green],
    [-1368.64,9343,-1368.9,9336.8,7.1,7.35,2.76,red,2,'TOBACCONIST','tobacco',blue],
    [-1368.9,9336.8,-1369.15,9329.8,9.3,8.27,2.78,brick,2,'BOOT MAKER','boots',claret],
    [-1369.8,9326.3,-1370.95,9314.5,9.71,8.27,3.16,brick,3,'BOOTS & SHOES','boots',green],
    [-1370.95,9314.5,-1372.55,9305.3,8.72,6.31,2.86,brick,2,'IRONMONGERY','hardware',blue]
  ]){
    const f=run(a,b,A,B),rear=shell(f,d,h,r,c,tile)
    shop(f,label,goods,paint,b===9378.9?1.35:0)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5),y=h>7.3?4.52:h-1.16
      sash(f,x,y,b===9314.5?1.93:1.28,1.49,b===9314.5?3:2)
      if(h>7.3)sash(f,x,h-.93,1.16,1.14)
      sash(rear,x,h-1.32,1.09,1.3)
      if(b===9361)dormer(f,x,h)
    }
    if(b===9314.5){
      dormer(f,0,h,1.76,true)
      f.box(0,h+.24,-.14,f.w,.57,.4,red)
      for(const k of sides)stack(f,k*.87,h+r-.48,-d/2,3,red)
    }else stack(f,f.w/2-.92,h+r-.44,-d/2,3,red)
  }
  house(-1368.6,9350,-1368.64,9343,7.76,5.41,2.48,brick)
  path([[-1366,9363.5],[-1380,9364],[-1402,9369]],3.25)
  path([[-1366,9328],[-1379,9328],[-1396,9334],[-1413,9335]],2.21)
  for(const row of [
    [-1382.6,9398.6,-1386,9388,5.6],[-1381,9386,-1390,9386,5.5],[-1392,9371,-1392,9384,5.3],
    [-1390,9362,-1375,9359,4.2],[-1408,9360,-1376,9347,4.2],[-1390,9343,-1375,9340,3.7],
    [-1408,9338,-1392,9332,5.2],[-1390,9338,-1378,9338,3.92],[-1408,9331,-1411,9310,5],
    [-1379,9326,-1391,9329,4.2],[-1402,9321,-1380,9315,4.5],[-1402,9316,-1380,9310,5.2]
  ])outbuilding(...row,3.52,1.81,red)
}

// Stratton House (1722) and Lodge. NHLE 1048924 and 1183402.
// Projecting central break, five arches, roof parapet, separate lodge
// door and the carriage passage between the shops and main front.
function stratton(){
  const f=run(-1378.6,9299.25,-1385.75,9285),h=7.42
  shell(f,12.62,h,3.69,red,tile)
  f.box(0,.27,.02,f.w,.58,.19,buff)
  f.box(0,h+.35,-.12,f.w,.88,.43,red)
  f.box(0,h+.81,-.08,f.w+.13,.16,.56,buff)
  for(const y of [3.78,7.06,7.41])f.box(0,y,.092,f.w+.09,.16,.33,brick)
  for(let i=-25;i<=25;i++)f.box(i*.302,7.21,.17,.14,.17,.21,buff)
  f.box(0,3.68,.11,3.64,8.09,.26,red)
  for(const x of [-6.22,-3.5,0,3.5,6.22]){
    const g=face(f,x,x===0?.26:.03)
    sash(g,0,5.29,1.47,2.02,3)
    arch(g,0,6.35,.86,.34,.142,.18,brick)
    g.box(0,6.67,.163,.268,.43,.21,trim)
    if(x===0)continue
    sash(g,0,2.12,1.49,2.1,3)
    arch(g,0,3.23,.86,.33,.142,.18,brick)
  }
  const g=face(f,0,.26)
  g.sign('1722',0,7.03,.032,1.13,.317,buff,iron)
  for(const k of sides){
    g.box(k*1.03,1.59,.148,.27,2.96,.27,trim)
    for(const y of [.57,2.91])g.box(k*1.03,y,.156,.41,.199,.47,buff)
    stack(f,k*6.52,10.43,-6.6,5,brick)
  }
  g.cyl(0,2.71,.057,.8,.8,.14,pane,20,0,pi/2)
  arch(g,0,2.71,.82,.82,.173,.114,trim)
  for(let i=1;i<8;i++)g.beam(0,2.71,.147,.8*Math.cos(pi*i/8),2.71+.8*Math.sin(pi*i/8),.147,.037,trim)
  door(g,0,1.23,2.63,green)
  for(let i=0;i<4;i++)g.box(0,.05+i*.13,.29+(3-i)*.25,2.4-i*.08,.179,.37,buff)
  const lodge=house(-1385.75,9285,-1389.5,9277.9,8.6,6.5,2.95,red)
  dormer(lodge,0,6.5)
  outbuilding(-1414,9286,-1396,9280,5.21)
  path([[-1370,9298],[-1380,9303],[-1401,9306]],3.2)
  boundary([[-1414,9286],[-1407,9301],[-1425,9327],[-1412,9350],[-1448,9363]],1.47)
  parcel([[-1421,9282],[-1423,9327],[-1447,9365],[-1490,9368],[-1511,9284]],pasture)
}

// Former Three Tuns, inn marked on the 25-inch plate. Plaster casks
// remembered by AAAHS, p.12. Saddler at the corner, butcher below it.
function east(){
  const a=run(-1371.88,9285.8,-1367.7,9296.7)
  shell(a,9.57,6.1,2.64,brick,tile,true)
  shop(a,'SADDLER','trunks',green)
  for(const x of [-3.79,0,3.79])sash(a,x,4.71)
  const b=run(-1367.7,9296.7,-1362,9310.8)
  shell(b,7.55,6.33,2.57,lime,tile)
  for(const x of [-5.35,-2.82,2.82,5.35]){
    sash(b,x,4.76)
    opening(b,x,1.51,1.69,1.38,3)
  }
  for(const [x,h] of [[-.5,4.38],[.5,4.38],[0,5.31]]){
    b.cyl(x,h,.07,.397,.397,.81,buff,10)
    for(const k of sides)b.cyl(x,h+k*.24,.07,.411,.411,.066,trim,10)
  }
  door(b,0,1.19,2.39,green)
  sign(b,'THREE TUNS',5.81)
  stack(b,6.65,8.48,-3.32,4,red)
  const shopfront=run(-1361,9313,-1359.7,9324)
  shell(shopfront,8,5.94,2.18,brick,slate)
  door(shopfront,0,1.14,2.59,claret)
  sign(shopfront,'BUTCHER',7.59,3.09)
  for(const k of sides)opening(shopfront,k*2.96,1.51,3.37,1.91,3)
  for(const k of sides)sash(shopfront,k*2.94,4.73)
  house(-1356.57,9327.17,-1352.1,9331.7,5.9,5.24,2.72,lime)
  for(const row of [
    [-1359,9299,-1345,9293,4.7],[-1344.8,9299,-1335,9295,4.54],
    [-1354,9312,-1338,9304,4.9],[-1351,9321,-1336,9314,4.57],
    [-1330,9304,-1321,9304,6.7]
  ])outbuilding(...row,3.18,1.65,brick)
}

// Broad Street before the precinct and Stratton Way. Keep the garden
// and fountain (D.Fn.) and a real gap for the carrier's cart entrance.
// The Queen Street and Stert returns belong to the market district.
function broad(s){
  const q=run(-1401,9253,-1383,9269.8)
  shell(q,11.58,7.4,3.9,brick,slate,true)
  door(q,0,1.25,2.88,green)
  pediment(q,0,3.21,2.45,.67)
  for(const x of [-9.16,-5.61,-2.87,0,2.87,5.61,9.16]){
    if(x!==0)sash(q,x,1.87,1.39,2.16)
    sash(q,x,5.39,1.41,1.87)
  }
  for(const k of sides)stack(q,k*6.12,10.43,-5.52,5,brick)
  const ret=face(q,q.w/2,-5.79,pi/2)
  for(const k of sides)for(const y of [1.87,5.39])sash(ret,k*2.76,y,1.3,1.76)
  house(-1377.26,9252.2,-1376,9234,7.2,5.48,2.33,brick,3)
  parcel([[-1372,9273],[-1372,9244],[-1350,9244],[-1351,9272]],lawn)
  boundary([[-1374,9271],[-1364,9271],[-1357,9271]],.63,true)
  boundary([[-1354,9271],[-1343,9272]],.63,true)
  const fountain=run(-1359.1,9271.39,-1357.6,9271.39)
  fountain.box(0,1,.07,1.35,2.35,.53,buff)
  pediment(fountain,0,2.12,1.56,.37)
  fountain.box(0,1.21,.326,.8,1.02,.15,stone)
  fountain.box(0,.74,.53,.93,.29,.52,trim)
  fountain.cyl(0,1.39,.46,.07,.07,.39,iron,8,0,pi/2)
  fountain.obstacle(0,.36,1.43,.92)
  house(-1350,9272,-1341.4,9272.29,6.92,6.19,2.47,brick)
  house(-1333,9273.52,-1316,9274.44,6.43,4.74,2.18,red,4)
  path([[-1337,9275],[-1336,9259],[-1351,9266]],3.4)
  outbuilding(-1342,9258,-1328,9253,6.65)
  const surgery=house(-1316,9274.44,-1305,9273,13.2,7.47,3.18,brick)
  gable(surgery,-2.42,5.34,7.35,3.54,red)
  opening(surgery,-2.42,8.12,1.46,1.57,2)
  bay(surgery,-3.65,5.16,2.74)
  house(-1296.5,9271.7,-1282.3,9269.4,8.84,5.37,2.74,lime,2)
  house(-1282.3,9269.4,-1262.6,9266.42,6.6,5.09,2.1,brick,4)
  outbuilding(-1299,9259,-1291,9257,3.94)
  outbuilding(-1252,9263,-1241,9260,6.17)
  house(-1257.7,9265,-1252,9263,11.4,5.81,2.24,red)
  for(const [a,b,A,B,d,h,n,c] of [
    [-1350,9284,-1362.3,9283,6.1,5.93,2,lime],
    [-1331,9285,-1350,9284,5.7,5.82,3,brick],
    [-1309,9285.4,-1331,9285,6.82,5.16,4,buff],
    [-1283,9281.6,-1309,9285.4,7.46,5.48,5,brick]
  ])house(a,b,A,B,d,h,2.27,c,n)
  for(const [a,b,A,B,d] of [[-1329,9296,-1323,9295,3.08],
    [-1321,9305,-1288,9292,5],[-1302,9313,-1281,9303,5.6]])outbuilding(a,b,A,B,d,3.7,1.72,red)
  for(const [a,b] of [[-1369,9255],[-1363,9243],[-1321,9236]])broadleaf(s,a,b,10.7)
}

export function abBath(s){
  square()
  west()
  stratton()
  east()
  broad(s)
  abBathNorth(s)
}
