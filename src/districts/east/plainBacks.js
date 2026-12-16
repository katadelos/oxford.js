import {run,face,shell,stack,sash,door,wall,brick,slate,oak,pane,cream,stone,iron,sides,pi} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'

// OS 25-inch street, plot and terrace lines, cross-checked against the
// first edition six-inch survey. Boulter Street retains its Victorian
// scale and roof shapes. Most of Caroline Street and Magdalen Prospect
// have been replaced. Their brickwork, heights and details are inferred.
const red='#994e3b',buff='#b08968',tile='#81513f',pale='#deceac',lime='#d1c6ad'
const doors=['#254036','#4a2922','#354351',oak]

function canted(f,u){
  f.box(u,.397,.359,2.015,1.085,.661,brick)
  f.box(u,.733,.444,2.213,.154,.884,stone)
  f.box(u,1.576,.363,1.872,1.562,.639,pane)
  sash(face(f,u,.612),0,1.549,1.064,1.468,2)
  for(const k of sides){
    const g=face(f,u+k*.891,.306,k*.773)
    g.box(0,1.532,.049,.754,1.627,.117,cream)
    g.box(0,1.534,.115,.617,1.447,.052,pane)
    g.box(0,1.534,.162,.645,.071,.059,cream)
    g.box(k*.355,1.532,.144,.109,1.679,.128,pale)
  }
  f.box(u,2.427,.413,2.322,.189,.981,cream)
  f.box(u,2.673,.364,2.385,.154,1.173,slate,0,0,.31)
}

// Put a series of houses between successive changes of bearing. Each
// house, bay and rear return has one level, including the end chimneys.
function houses(a,b,A,B,n,d,h,r,finish,garden=0,returns=true){
  const axis=run(a,b,A,B),w=axis.w/n
  const line=i=>axis.point(w*(i-n*.5),0)
  for(let i=0;i<n;i++){
    const f=run(...line(i),...line(i+1)),k=i%2?-1:1
    const c=finish[i%finish.length],u=k*(w/2-.876)
    const back=shell(f,d,h,r,c)
    door(f,u,.948,2.164,doors[(i+Math.floor(a))%doors.length])
    if(garden){
      canted(f,-k*.709)
      f.box(u,2.512,.148,1.366,.118,.411,pale)
      const gap=1.462
      f.box(-k*gap/2,.146,garden,w-gap,.941,.217,red)
      f.box(-k*gap/2,.637,garden,w-gap+.072,.117,.287,stone)
      f.obstacle(-k*gap/2,garden,w-gap,.231)
      f.box(k*(w/2-gap),.287,garden,.267,1.321,.267,brick)
      f.box(k*(w/2-gap),.986,garden,.322,.124,.341,cream)
      f.box(-k*w/2,.116,garden*.5,.176,.999,garden,red)
      f.box(-k*w/2,.621,garden*.5,.245,.098,garden,stone)
      f.obstacle(-k*w*.5,garden*.5,.161,garden)
    }else sash(f,-k*.721,1.467,1.247,1.414)
    sash(f,-k*.292,h-1.211,1.244,1.403)
    sash(back,k*.453,h-1.211,1.046,1.271,2)
    if(c===red||c===brick){
      f.box(-k*.292,h-.424,.081,1.607,.173,.218,buff)
      f.box(0,2.876,.039,w,.099,.124,buff)
    }
    if(i%2===0)stack(f,w/2-.163,h+r-.779,-d/2,3,brick)
    if(returns){
      const wing=face(f,0,-d-1.537,k*pi/2)
      wing.w=3.174
      shell(wing,w*.433,3.426,1.028,i%3?brick:c,slate)
      sash(wing,-.414,1.615,1.07,1.147,2)
      door(back,-k*1.073,1.018,2.109)
    }
  }
}

function yard(a,b,A,B,d,h,c=brick){
  const f=run(a,b,A,B)
  const back=shell(f,d,h,d*.307,c,c===brick?slate:tile)
  const n=Math.max(1,Math.floor(f.w/2.889))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    if(i===0){
      f.box(u,.84,.06,1.616,2.572,.146,oak)
      f.beam(u-.689,.451,.154,u+.694,1.821,.154,.087,buff)
      for(const y of [.378,1.89])f.box(u,y,.162,1.51,.121,.102,buff)
    }else sash(f,u,1.448,1.217,1.084,2)
    if(h>4.44){
      sash(f,u,3.794,1.061,1.081,2)
      sash(back,u,3.787,.913,1.146,2)
    }
  }
}

// View along Boulter Street in the city conservation appraisal, fig. 33.
// Shallow gardens enclosed on three sides and a break in each terrace
// where the streets turn. EA surface samples give ridges near 7.8 m.
function boulter(){
  houses(1485.37,392.27,1456.84,356.48,10,7.037,5.614,2.286,[red,brick,brick,brick,lime],1.849)
  houses(1515.03,430.17,1488.44,396.71,9,7.168,5.721,2.209,[brick,brick,lime,brick,red,red],1.794)
  houses(1473.21,356.64,1502.28,391.43,10,6.952,5.462,2.216,[red,red,brick,buff,red],1.766)
  houses(1504.66,394.17,1537.07,437.99,12,6.812,5.511,2.071,[brick,red,brick,brick,lime],1.727)
  // Boundary of the older plots on Bath Street, before the three arms
  // of Phelps Place. Keep the rear lane open at the terrace break.
  for(const e of [
    [1486.62,357.71,1502.8,376.49],[1502.8,376.49,1536.78,417.49],
    [1536.78,417.49,1547.39,431.97],[1517.68,360.14,1542.19,393.71],
    [1498.54,371.58,1521.49,355.94],[1504.62,378.11,1531.21,358.07],
    [1509.29,384.29,1531.74,370.43],[1513.99,390.51,1529.43,380.24],
    [1519.52,396.52,1549.48,377.91],[1525.26,403.19,1554.11,384.3],
    [1530.51,409.41,1558.64,391.64],[1536.78,417.49,1559.15,403.21],
    [1541.91,425.51,1558.82,416.28],[1546.88,431.74,1559.39,424.51],
    [1449.28,364.61,1468.39,389.22],[1468.39,389.22,1487.57,414.79],
    [1487.57,414.79,1503.51,434.28],[1503.51,434.28,1510.62,446.81]
  ])wall(...e,1.511,buff)
  yard(1535.81,362.54,1544.21,356.54,5.683,5.233,red)
  yard(1543.03,400.72,1554.04,393.59,3.58,3.183)
  yard(1541.19,451.27,1554.86,447.03,4.102,4.932)
  yard(1554.84,447.12,1560.16,445.76,6.361,4.801,red)
}

function caroline(){
  // The bare patch at the upper end is deliberate. The contemporary
  // sheet breaks off the built frontage well short of the river.
  houses(1470.92,469.88,1456.48,438.21,8,6.283,5.136,1.842,[buff,brick,red,brick,brick,stone],0,false)
  houses(1465.47,430.91,1478.71,460.87,7,6.141,5.264,1.938,[brick,brick,buff,red,stone],0,false)
  yard(1437.98,383.76,1444.92,373.52,5.332,3.942)
  yard(1443.13,389.67,1455.96,381.58,2.232,2.244,red)
  for(const e of [
    [1435.87,449.29,1450.4,442.62],[1436.08,452.85,1452.06,445.77],
    [1436.49,456.08,1453.12,448.67],[1436.66,459.39,1455.69,451.73],
    [1436.81,465.74,1460.81,456.73],[1435.71,448.81,1436.68,465.81],
    [1471.49,427.42,1487.57,417.68],[1473.66,430.6,1490.77,420.97],
    [1475.31,434.37,1493.44,424.11],[1477.06,438.29,1495.86,427.66],
    [1478.77,442.77,1498.54,431.71],[1481.17,446.47,1501.06,435.94],
    [1482.24,450.71,1504.11,439.68],[1483.26,454.68,1505.83,445.84],
    [1441.66,381.28,1443.13,389.67],[1455.96,381.58,1464.06,391.47],
    [1441.77,465.36,1445.03,478.71],[1449.02,469.15,1451.64,477.13],
    [1456.13,459.88,1460.88,475.95],[1458.29,458.12,1464.02,474.71],
    [1484.66,454.49,1488.47,466.87],[1492.49,450.71,1496.62,464.96],
    [1498.27,447.71,1503.73,464.21]
  ])wall(...e,1.693,buff)
  yard(1456.51,462.77,1447.02,466.54,3.281,3.754)
  yard(1483.49,469.43,1482.11,460.02,2.623,4.071)
}

function prospect(){
  // The two small blocks lie beside the former landing for the
  // footbridge. They predate the modern halls occupying this bank.
  houses(1394.21,433.02,1390.18,418.44,4,6.603,5.188,1.869,[red,buff,brick,brick],0,false)
  houses(1399.31,415.8,1404.66,433.77,4,6.814,5.332,2.025,[brick,red,brick,stone],0,false)
  houses(1409.57,485.55,1397.11,442.93,10,6.797,5.412,2.092,[brick,red,brick,buff,brick],0,false)
  houses(1410.18,454.58,1414.96,473.79,4,6.827,5.287,2.013,[brick,brick,red,buff],0,false)
  for(const e of [
    [1375.64,424.27,1384.24,421.86],[1375.84,428.92,1385.21,425.38],
    [1376.02,432.71,1386.21,429.47],[1376.33,436.41,1387.31,433.34],
    [1406.29,413.21,1414.26,409.64],[1407.63,417.74,1417.44,413.83],
    [1408.77,421.57,1419.87,418.88],[1410.18,426.42,1422.17,423.09],
    [1411.79,431.02,1424.97,427.37],[1414.26,409.64,1424.97,427.37],
    [1375.64,424.27,1376.41,458.81],[1376.41,458.81,1377.14,479.93],
    [1376.56,446.9,1390.11,443.42],[1376.6,451.43,1391.08,447.93],
    [1376.7,458.49,1393.42,455.38],[1376.8,462.42,1394.62,459.16],
    [1376.94,466.62,1396.04,463.39],[1377.02,470.81,1396.97,467.61],
    [1377.11,475.22,1398.12,471.37],[1377.14,479.93,1399.78,475.88],
    [1380.23,483.58,1400.93,480.11],[1382.41,478.91,1385.51,492.74],
    [1416.73,452.59,1435.71,448.81],[1418.19,456.44,1435.31,451.92],
    [1419.21,460.71,1436.49,456.08],[1421.07,469.91,1428.06,468.79],
    [1424.09,469.21,1425.72,482.61],[1435.52,465.21,1436.71,479.99]
  ])wall(...e,1.531,buff)
  yard(1375.31,484.71,1375.86,493.78,6.507,4.936,stone)
  yard(1383.88,485.66,1385.75,492.36,4.513,4.531)
  yard(1395.08,490.95,1394.41,485.32,4.161,4.694,red)
  yard(1423.29,482.21,1421.82,473.78,4.514,5.121)
  yard(1432.24,480.82,1432.09,459.47,4.16,4.932,red)
  yard(1420.79,465.71,1427.95,463.45,4.821,4.235,buff)
}

export function plainBacks(s){
  boulter()
  caroline()
  prospect()
  for(const [a,b,h] of [[1379.43,439.48,5.613],[1383.08,453.55,4.48],[1385.61,466.49,5.67],
    [1413.2,437.56,5.92],[1425.23,449.43,4.818],[1429.76,469.22,5.134],[1444.53,447.19,4.19],
    [1455.11,412.71,5.613],[1481.94,430.75,4.37],[1496.46,435.47,5.102],
    [1521.32,372.27,5.192],[1536.58,380.49,7.22],[1542.26,387.11,6.27],[1537.11,400.48,7.63],
    [1547.83,412.31,5.62],[1553.96,425.29,6.13],[1557.33,373.33,7.91]])
    tree(s,...world(a,b),h)
}
