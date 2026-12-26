// Walled garden c.1901, before the later rock and bog gardens.
// OS 25-inch controls the walks. Balfour's systematic arrangement, Minn
// POX0103510 and Taunt POX0093892 give the bed form and grass aisles.
// The schedule, species and individual tree stations are reconstructions.
import {garden,gardenBearing,botanicRoads,gardenBank} from './botanicSurvey.js'

const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>garden(x+u*w/2,z+v*d/2))
export const beds=[]
for(const [cx,width] of [[-44.75,13.37],[-16.01,22.17],[16.175,21.94],[42.061,12.46]]){
  for(const side of [-1,1]){
    const count=cx< -40?6:side<0?7:8
    for(let j=0;j<count;j++){
      const cut=j===0&&Math.abs(cx)<20?5.24:0
      const x=cx+Math.sign(cx)*cut/2,z=side*(8.97+3.927*j),w=width-cut,d=2.117
      beds.push({i:beds.length,x,z,w,d,angle:gardenBearing,soilHeight:.015,use:'bed',points:rect(x,z,w,d)})
    }
  }
}
export const parcels=[
  ...beds,
  {use:'wood',points:rect(-44.5,44,19.6,7.3)},
  {use:'lawn',points:rect(-1,4.7,112,91)},
  {use:'garden',points:[[-64,-93.5],[-7,-79.87],[39.59,-66.69],[59,-58],[65,-31],[74,0],
    [74,46],[64,69],[48,70],[10,76],[-58,64],[-62,44]].map(p=>garden(...p))},
  {use:'garden',points:[...gardenBank.slice(1,-1),garden(12,73),garden(54,27),garden(52,-45)]},
  {use:'pasture',points:[[1125,432],[1154,458],[1140,507],[1115,491],[1116,464]]}
]
export const paths=botanicRoads.slice(2).map(([points,width])=>({points,width}))
paths.push({points:[[-21,-60],[-12,-58],[0,-57.6],[12,-58],[20,-59]].map(p=>garden(...p)),width:3.2})
for(const k of [-1,1])paths.push({points:[garden(k*8.965,-58.4),garden(k*8.965,-48.4),garden(k*7,-40.9)],width:1.419})

export const standards=[]
function trees(species,stations,local=true){
  for(const [x,z,height] of stations){
    const [a,b]=local?garden(x,z):[x,z]
    standards.push({species,a,b,height})
  }
}
// POX0093714 (1901), POX0094018 and POX0560742. Keep both axes open.
for(const k of [-1,1])trees('holly',[[5.03,2.97],[6.47,2.37],[7.23,1.35],[10.843,1.88],[12.33,2.41]]
  .map(([x,h])=>[k*x,-55.38-.4*Math.sin(x),h]))
trees('pine',[[-48,-77,15],[-21,-70,11],[7.5,-67.6,14.2],[19,-66.4,12.5]])
trees('plane',[[-55,-83,14],[-34,-72,13],[-5,-69,11],[31,-64.9,10],[49,-56,11]])
trees('lime',[[-10.6,-44.8,14.8],[9.3,-44.7,15.7],[-23.8,-36.9,13.4],
    [22.7,-36.5,12.7],[-7.8,-36.1,11.3],[11.9,-35.8,10.6]])
trees('willow',[[1128,424,9],[1123,434,13],[1119,449,11],[1116,464,12],
    [1117,481,10],[1116,491,8],[1086,515,10],[1042,538,12],[1014,555,9]],false)
trees('ash',[[1136,434,14],[1131,446,16],[1124,455,12],[1138,462,15],
    [1126,477,14],[1136,487,11],[1146,495,12],[1102,508,12],[1061,532,14],
    [1086,487,11],[1062,501,10],[1033,516,12]],false)
trees('hazel',[[1123,426,3],[1118,436,4],[1116,446,3],[1115,461,3],
    [1115,476,4],[1115,488,3],[1094,482,2],[1081,496,2.6]],false)
trees('yew',[[-53.34,-33.211,9.3],[-38.4,-5.289,8.6],[-28.29,6.29,7.39]])
trees('maple',[[-26,-6.39,10.37],[-10.42,4.59,8.09],[8.22,-5.02,10.15],[27.876,-4.269,7.45],[36.289,5.496,8.72]])
trees('yew',[[49.14,-33.71,8.46],[-52.98,27.18,6.9]])
trees('pine',[[-37.1,43.22,9.48]])
trees('beech',[[-14.69,43.06,10.47],[11.15,44.09,8.39],[35.316,45.76,9.86],[49.1,33.96,6.81]])
trees('elm',[[-61.53,-44.81,12.331],[-62.453,-33.92,14.723],[-62.16,-14.698,11.573],[75.11,21.085,8.14],[75.21,30.28,12.35],[68.57,58.715,8.541],[-45.76,71.65,13.844],[-37.73,74.26,12.264],[-24.43,75.3,8.44]])
