import {broadleaf} from '../../landscape/trees.js'
import {parcel,lawn,clay,pasture,path} from '../../landscape/cover.js'
import {barn,house,boundary} from './ducklington.js'
import {range,tile,brick} from './wolvercotHouses.js'
import {hip} from './woodstockCentre.js'
import {run,face,sash,opening,door,stack,pi,slate} from '../central/highSouthStone.js'

// OS 25-inch Kidlington plate SP 49 11–12. The woodland is labelled
// Stratfield Brake. Follow its scalloped north edge and the narrowing
// tongue to Oxford Road. The southern field edges are in data/fields.
export const oxfordRoadCopseViews=[
  ['Stratfield Brake',-1320,-5329,349,6],
  ['Frieze Farm',-1493,-4891,325,6],
  ['Peartree Hill Farm',-1324,-4468,12,4]
]
export const oxfordRoadCopseRoads=[
  [[[-1882,-4778],[-1827,-4784],[-1720,-4798],[-1637,-4817],[-1609,-4827],
    [-1537,-4870],[-1494,-4896],[-1479,-4905]],3.2,false],
  [[[-1575,-4206],[-1550,-4220],[-1508,-4245],[-1467,-4274],[-1440,-4301],
    [-1421,-4333],[-1380,-4436],[-1362,-4455],[-1332,-4463],[-1320,-4497]],3.5,false]
]

function brake(s){
  // Easting and north/south limits, in metres. The map indicates
  // broadleaves. Tree spacing and the gaps between crowns are inferred.
  const sections=[
    [-1702,-5318,-5294],[-1668,-5320,-5290],[-1597,-5352,-5291],
    [-1527,-5364,-5303],[-1440,-5394,-5321],[-1387,-5421,-5331],
    [-1349,-5450,-5339],[-1319,-5490,-5344],[-1295,-5496,-5350],
    [-1263,-5477,-5358],[-1261,-5424,-5358],[-1221,-5428,-5367],
    [-1220,-5428,-5391],[-1151,-5431,-5390],[-1084,-5430,-5388],
    [-1026,-5442,-5387],[-1017,-5410,-5387]
  ]
  parcel([...sections.map(([a,b])=>[a,b]),...sections.map(([a,,b])=>[a,b]).reverse()],
    {colour:'#566037',height:.32})
  for(let i=1;i<sections.length;i++){
    const [a,b,c]=sections[i-1],[A,B,C]=sections[i]
    if(A-a<3)continue
    const n=Math.round((A-a)/11)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,x=a+(A-a)*t,lo=b+(B-b)*t,hi=c+(C-c)*t
      const m=Math.ceil((hi-lo)/12)
      for(let k=0;k<m;k++){
        const z=lo+(hi-lo)*(k+.5+.34*Math.sin(x+14*k))/m
        broadleaf(s,x+3.4*Math.sin(z),z,12.4+4.3*Math.cos(x+3*z))
      }
    }
  }
}

// Frieze Farm SP 49498 11412. NHLE 1045789 (1986): limestone core,
// gabled return and early C19 tile-hung bay under a shallow slate hip.
// The older roof covering, heights, court uses and orchard spacing inferred.
function frieze(s){
  parcel([[-1534,-4902],[-1495,-4925],[-1489,-4900],[-1527,-4886]],lawn)
  parcel([[-1496,-4919],[-1479,-4936],[-1455,-4908],[-1484,-4890]],clay)
  const f=range(-1508,-4906,-1498,-4911,7.8,5.32,3.17)
  door(f,-.7,1.09,2.23)
  for(const x of [-2.09,.69])opening(f,x,1.49,.65,1.16,1,3)
  opening(f,-2.56,4.16,.76,1.16,1,3)
  opening(f,1.87,4.16,1.74,1.16,3,3)
  stack(f,-4.51,8.29,-3.9,3,brick)
  const wing=range(-1505,-4923,-1498,-4909,5.22,5.12,2.7)
  stack(wing,6.54,7.73,-2.61,2,brick)
  for(const y of [1.48,4.02]){
    for(const x of [-3.87,3.87])opening(wing.back,x,y,1.11,1.07,2,2)
    opening(face(wing,wing.w/2,-2.61,pi/2),0,y,1.67,1.14,3,3)
  }
  const bay=run(-1512.8,-4902.8,-1507.8,-4905.3)
  bay.box(0,2.03,-4,5.59,6.17,8,tile)
  bay.block(0,-4,5.59,8)
  hip(bay,5.59,8,5.11,1.57,slate)
  for(const y of [1.49,3.96])sash(bay,0,y,1.21,1.62)
  barn([-1493,-4915,-1474,-4925],6.3,3.96,2.75)
  barn([-1461,-4908,-1472,-4924],6.8,3.13,1.93)
  barn([-1459,-4908,-1470,-4902],5.1)
  barn([-1532,-4927,-1538,-4937],5)
  barn([-1394,-4974,-1400,-4983],4.3)
  boundary([[-1517,-4917],[-1526,-4912],[-1534,-4902],[-1527,-4886],[-1502,-4896]])
  for(const [a,b,h] of [[-1539,-4958,6],[-1528,-4940,5],[-1509,-4927,7],
    [-1518,-4913,11],[-1503,-4876,9],[-1517,-4852,13],[-1494,-4847,12],
    [-1468,-4886,8],[-1549,-4862,11],[-1601,-4824,9]])broadleaf(s,a,b,h,true)
}

// OS SP 493 106 and SP 496 110. Small isolated courts on either side
// of the Woodstock road. Outlines from the plan. Elevations, facing
// materials and the division of domestic from farm use approximate.
function hillFarms(s){
  parcel([[-1625,-4219],[-1572,-4239],[-1559,-4211],[-1613,-4196]],clay)
  house([-1620,-4211,-1606,-4216],6.1,4.63,2.64,'cdc','ccc',slate)
  barn([-1600,-4221,-1571,-4232],6.23,3.76,2.93,tile)
  barn([-1573,-4210,-1580,-4227],5.7,3.32,2.11,tile)
  barn([-1599,-4203,-1604,-4215],5.8)
  parcel([[-1331,-4507],[-1285,-4506],[-1289,-4467],[-1336,-4464]],pasture)
  house([-1326,-4514,-1310,-4515],6.73,5.01,2.37,'ccdc','cccc',slate)
  barn([-1307,-4505,-1308,-4517],4.72)
  barn([-1326,-4504,-1309,-4505],4.9)
  barn([-1342,-4468,-1359,-4462],5.39)
  path([[-1320,-4497],[-1330,-4499],[-1331,-4511],[-1319,-4512]],2.4)
  for(const [a,b,h] of [[-1614,-4199,9],[-1589,-4203,11],[-1629,-4218,14],
    [-1367,-4515,12],[-1378,-4530,13],[-1329,-4527,11],[-1291,-4498,8],
    [-1310,-4465,9],[-1344,-4492,12]])broadleaf(s,a,b,h,true)
}

export function oxfordRoadCopse(s){
  brake(s)
  frieze(s)
  hillFarms(s)
}
