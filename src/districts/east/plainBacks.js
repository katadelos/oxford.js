import {run,shell,sash,wall,brick,slate,oak,stone} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {cottages,red as clay,common,stock} from './stClementsHouses.js'
import {world} from '../../survey/southRoads.js'

// OS 25-inch street, plot and terrace lines, cross-checked against the
// first edition six-inch survey. Boulter Street retains its Victorian
// scale and roof shapes. Most of Caroline Street and Magdalen Prospect
// have been replaced. Their brickwork, heights and details are inferred.
const red='#994e3b',buff='#b08968',tile='#81513f'
const source='OS 25-inch East SP5206. Boulter Street, city appraisal fig.33 and Street View May 2022 at 1500.73,390.50.'
const inferred='Original lights, yard openings, bay spread, paint, demolished terraces and roofs.'
function houses(id,from,to,count,depth,eaves,rise,wall,options){
  cottages({id:'plain/'+id,from,to,count,depth,eaves,rise,wall,period:1899,source,inferred,
    head:'plain',rows:4,...options})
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
  const bay={head:'stone',rows:2,band:'buff',rails:true,wing:3.174,ends:[-1,1]}
  houses('boulter-west-head',[1485.37,392.27],[1456.84,356.48],10,7.037,5.614,2.286,common,
    {...bay,garden:1.849,bays:Array(10).fill('canted')})
  houses('boulter-west-foot',[1515.03,430.17],[1488.44,396.71],9,7.168,5.721,2.209,clay,
    {...bay,garden:1.794,bays:Array(9).fill('canted')})
  houses('boulter-east-head',[1473.21,356.64],[1502.28,391.43],10,6.952,5.462,2.216,clay,
    {...bay,garden:1.766,wing:2.13,bays:Array(10).fill('canted')})
  houses('boulter-east-foot',[1504.66,394.17],[1537.07,437.99],12,6.812,5.511,2.071,common,
    {...bay,garden:1.727,wing:[2.64,2.64,...Array(10).fill(3.174)],bays:Array(12).fill('canted')})
  // Boundary of the older plots on Bath Street, before the three arms
  // of Phelps Place. Keep the rear lane open at the terrace break.
  for(const e of [
    [1486.62,357.71,1502.8,376.49],[1502.8,376.49,1536.78,417.49],
    [1536.78,417.49,1547.39,431.97],
    [1498.54,371.58,1521.49,355.94],[1504.62,378.11,1521.53,365.38],
    [1509.29,384.29,1523.4,375.58],[1513.99,390.51,1524.83,383.3],
    [1519.52,396.52,1530.66,389.68],[1525.26,403.19,1544.51,390.45],
    [1530.51,409.41,1548.84,397.8],[1536.78,417.49,1559.15,403.21],
    [1541.91,425.51,1558.82,416.28],[1546.88,431.74,1559.39,424.51],
    [1449.28,364.61,1468.39,389.22],[1468.39,389.22,1487.57,414.79],
    [1487.57,414.79,1503.51,434.28],[1503.51,434.28,1510.62,446.81]
  ])wall(...e,1.511,buff)
  yard(1543.03,400.72,1554.04,393.59,3.58,3.183)
  yard(1541.19,451.27,1554.86,447.03,4.102,4.932)
  yard(1554.84,447.12,1560.16,445.76,6.361,4.801,red)
}

function caroline(){
  // The bare patch at the upper end is deliberate. The contemporary
  // sheet breaks off the built frontage well short of the river.
  houses('caroline-west',[1470.92,469.88],[1456.48,438.21],8,6.283,5.136,1.842,stock,
    {ends:[1],wing:[0,0,0,0,1.94,0,0,0]})
  houses('caroline-east',[1465.47,430.91],[1478.71,460.87],7,6.141,5.264,1.938,common,
    {ends:[-1],head:'gauged',hand:-1,wing:[0,0,0,1.86,1.86,0,0]})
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
  houses('prospect-west-head',[1394.21,433.02],[1390.18,418.44],4,6.603,5.188,1.869,common,
    {ends:[-1,1],wing:1.85,gableBase:-1.86})
  houses('prospect-east-head',[1399.31,415.8],[1404.66,433.77],4,6.814,5.332,2.025,common,
    {ends:[-1,1],hand:-1,wing:2.39})
  houses('prospect-west-foot',[1409.57,485.55],[1397.11,442.93],10,6.797,5.412,2.092,clay,
    {ends:[1],head:'gauged',wing:[0,0,0,1.69,0,0,0,0,0,0]})
  houses('prospect-east-foot',[1410.18,454.58],[1414.96,473.79],4,6.827,5.287,2.013,stock,
    {ends:[-1],head:'stone',hand:-1})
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
    [1547.83,412.31,5.62],[1553.96,425.29,6.13]])
    tree(s,...world(a,b),h)
}
