import {run,face,groundLevel,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {world,angle} from '../../survey/southRoads.js'
import {mitres,layFlag} from '../../survey/streetProfile.js'
import {layPaving} from '../../survey/flagstones.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {lawn,gravel,parcel,path} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {laneWall} from './bulwarksWall.js'
import {border,gatePier,gardenWall} from '../west/newRoadEdges.js'
import {border as flowers} from '../north/beaumontBorders.js'

const iron=material('iron','#393937'),oak=material('wood','#64503d')
const gravelYard={...gravel,colour:'#a69a84'},earth={colour:'#796950',height:0,priority:22}
const soil=material('rubble','#675242')

// Bellamy POX0102986, 1900, bottom left. Long flags, a pale kerb
// then close parallel files of small stones. The two outer files dip
// towards the drain. Widths and falls inferred from the foreground.
function walk(line,width,files,inner=0){
  const normals=mitres(line)
  for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i]),data=[]
    const skew=j=>normals[j][0]*Math.cos(f.yaw)-normals[j][1]*Math.sin(f.yaw)
    const at=(t,z)=>f.w*(t-.5)+z*(skew(i-1)*(1-t)+skew(i)*t)
    function course(z,Z,low,high,module,code,shift=0){
      const n=Math.round(f.w/module)
      const p=(u,d,y)=>{
        const x=at(u,d)
        return [x,groundLevel(f,x,d)+y,d]
      }
      for(let k=0;k<n+shift;k++){
        const a=Math.max(0,(k-shift)/n),b=Math.min(1,(k+1-shift)/n)
        data.push(...p(b,Z,high),...p(a,Z,high),...p(a,z,low),...p(b,z,low),code??(k*3+i)%8)
        const t=(a+b)/2,d=(z+Z)/2
        layFlag(...world(...f.survey(at(t,d),d)),f.yaw-angle,(b-a)*f.w,Z-z,0,line,low,high)
      }
    }
    const split=(width-.184)*.52
    course(inner,split,.106,.095,.941)
    course(split,width-.184,.095,.084,.873,undefined,.5)
    course(width-.184,width,.084,.08,1.134,8)
    for(let k=0;k<files;k++){
      const z=width+.098*k
      course(z,z+.098,.015+Math.abs(k-2)*.006,.015+Math.abs(k-1)*.006,.181,9,k%2*.5)
    }
    layPaving(f,data)
  }
}

// Tiles set on edge retain the short end of each cultivated strip.
// Lay the long sides between them. The dark inset is below the lip,
// so the foliage grows from the bed rather than from the edging.
const edging=stockSection('green-garden-tile',[
  [-.5,-.5],[.5,-.5],[.5,.427],[.398,.5],[-.401,.5],[-.5,.427]])
const clays=['#8f513c','#9b5b40','#864b38','#a76748'].map(c=>edging(material('tile',c)))
function bed(s,a,b,w,n,h){
  const f=run(...a,...b),l=f.w
  for(const k of sides){
    const panels=Math.round(l/.271)
    for(let i=0;i<panels;i++){
      const x=(i+.5)*l/panels-l/2,z=k*w/2
      f.box(x,groundLevel(f,x,z)-.028,z,l/panels-.004,.268,.041,clays[(i+1+k)%4])
    }
    const g=face(f,k*(l/2+.022),0,k*Math.PI/2),ends=Math.round(w/.251)
    for(let j=0;j<ends;j++){
      const x=(j+.5)*(w+.041)/ends-(w+.041)/2
      g.box(x,groundLevel(g,x,0)-.028,0,(w+.041)/ends-.004,.268,.042,clays[j%4])
    }
  }
  const point=(u,v)=>f.survey(l*(u-.5),w*v)
  parcel([point(0,-.5),point(1,-.5),point(1,.5),point(0,.5)],earth)
  for(let j=0;j<n;j++){
    const u=(j+.5)/n,[x,z]=point(u,.057*Math.sin(j*3.71)),t=(u-.5)*l
    f.box(t,groundLevel(f,t,0)-.043,0,l/n+.002,.184,w-.039,soil)
    shrub(s,x,z,h*(1+.154*Math.sin(j*1.634+a[0])))
  }
  return f
}

// Paired pea sticks along one bed only. Bind the crossing above
// the ridge pole. Both legs start inside the tile and the end
// stays come back into the next pair, clear of the side paths.
function peas(f){
  const pole=material('wood','#8a6f49'),tie='#b69d76'
  const n=9,pitch=(f.w-.551)/(n-1)
  for(let j=0;j<n;j++){
    const x=pitch*(j-(n-1)/2),y=groundLevel(f,x,0)
    for(const k of sides){
      f.beam(x,y+.025,k*.316,x+.027*k,y+1.74,-k*.046,.032,pole)
      f.beam(x+.023*k,y+1.456,.061*k,x-.021*k,y+1.525,-.042*k,.009,tie)
      if(j===0||j===n-1)f.beam(x,y+.092,k*.29,x+(j===0?pitch:-pitch),y+1.487,0,.024,pole)
    }
    if(j)f.beam(x-pitch,groundLevel(f,x-pitch,0)+1.453,0,x,y+1.453,0,.033,pole)
    for(const rise of [1.466,1.484,1.51])f.cyl(x,y+rise,0,.044,.044,.009,tie,8)
  }
}

// The garden wicket and both short runs end at piers. Keep the gap
// open and turn the hinges with the oak leaf against the inner wall.
function wicket(a,b,hand){
  const f=run(...a,...b)
  for(const k of sides)gatePier(f,k*f.w/2,1.884,.357)
  const g=face(f,hand*(f.w/2-.218),.19,hand*Math.PI/2)
  const w=f.w-.435,n=Math.ceil(w/.141),y=groundLevel(g,-hand*w/2,0)
  pavedApron(f,-w/2+.082,-.522,w-.164,1.276,2,2,.037,.042)
  for(let i=0;i<n;i++)g.box(-hand*(i+.5)*w/n,y+.851,0,w/n-.004,1.58,.041,oak)
  for(const h of [.336,1.324]){
    g.box(-hand*w/2,y+h,.058,w,.114,.074,oak)
    g.box(-hand*w*.288,y+h,-.027,w*.65,.054,.012,iron)
    g.cyl(0,y+h,-.042,.019,.019,.148,iron,10)
    for(const u of [.085,.261,.531])g.cyl(-hand*w*u,y+h,-.037,.012,.015,.014,iron,6,0,Math.PI/2)
  }
  g.beam(-hand*.071,y+.396,.055,-hand*(w-.071),y+1.268,.055,.071,oak)
  g.obstacle(-hand*w/2,.028,w,.132)
}

// OS 1900, Oxford Archaeology Worcester Street fig.10. Two tree
// symbols inside the returning wall at the Worcester corner. The trees
// behind the left wall in POX0143907 rise above the cottage. Species,
// gate positions and kitchen beds within these divisions are choices.
function laneGardens(s){
  const gate=[-30.88,3.82],post=[-29.13,3.44]
  laneWall(s,[[-35.32,18.7],[-36.82,6.02],gate],1.684,{width:.414,green:[1]})
  laneWall(s,[post,[-22.5,2.16],[-15.9,1.39],[-10.78,1.173],[3.16,.483]],1.684,{width:.414,green:[2,4]})
  laneWall(s,[[3.16,.483],[5.08,7.76],[-6.18,13.94],[-18.89,22.45],[-30.36,30.13],[-30.36,26.96]],
    2.027,{width:.409,green:[2,3,5]})
  wicket(gate,post,-1)
  parcel([[-36.79,6.11],[-22.48,2.16],[3.15,.49],[5.01,7.77],[-18.93,22.45],[-30.39,30.13],[-34.62,18.62]],lawn)
  path([[-30.31,-1.16],[-30,3.49],[-29.81,9.83],[-30.19,15.67],[-28.46,19.43],[-27.73,24.81],[-30.44,25.19]],1.27,gravel)
  path([[-29.81,9.83],[-25.84,12.41],[-19.8,15.31],[-12.33,10.64],[-4.02,6.52],[1.36,4.19],
    [-3.69,3.71],[-14.31,5.76],[-21.28,7.66],[-26.97,10.92],[-29.81,9.83]],1.15,gravel)
  path([[-19.8,15.31],[-23.23,18.06],[-26.66,20.23],[-28.46,19.43]],1.06,gravel)
  border(s,[[-34.89,16.46],[-35.97,6.68],[-31.68,5.11]],1.07,.724)
  border(s,[[-28.24,4.24],[-22.19,3.15],[-13.84,2.06],[-5.05,1.64]],.867,.6,'box')
  border(s,[[-28.13,26.56],[-22.37,22.84],[-17.03,19.13]],1.09,.826)
  // The diagonal back lane gives the narrow plot on the opposite
  // side its triangular end. The rubble dies into two cottage gables.
  const latch=[-7.57,20.06],hinge=[-5.96,19.04]
  laneWall(s,[[-18.46,27.64],[-17.74,27.32],latch],1.786,{width:.38,green:[2]})
  laneWall(s,[hinge,[7.75,12.01],[11.16,24.47],[14.99,33.32],[12.728,38.174]],
    1.786,{width:.38,green:[1,3]})
  wicket(latch,hinge,1)
  parcel([[-17.74,27.32],[-5.96,19.04],[7.75,12.01],[11.16,24.47],[14.99,33.32],
    [12.728,38.174],[-12.67,36.38],[-17.98,32.1]],lawn)
  path([[-8.171,17.49],[-6.75,19.55],[-4.69,23.1],[-5.54,29.17],[-5.63,34.1],[3.1,35.17],[10.48,34.76],
    [10.13,31.72],[9.263,25.31],[8.883,23.887],[7.272,24.176],[-2.64,25.53],[-4.69,23.1]],1.247,gravelYard)
  path([[-5.63,34.1],[-10.96,33.66],[-11.38,31.36],[-12.61,31.36]],1.18,gravelYard)
  path([[6.044,24.38],[5.742,25.302]],1.044,gravelYard)
  path([[4.36,35.14],[4.42,31.78]],1.864,gravelYard)
  for(const [x,z,u,v] of [[-11.38,33.221,-14.76,36.136],[-8.2,33.89,-7.074,36.467],
    [-1.82,34.71,-3.107,36.792],[2.529,35.01,5.668,37.54],[9.29,34.75,9.112,37.995]])
    path([[x,z],[u,v]],.923,gravelYard)
  border(s,[[-16.16,27.28],[-12.63,24.93],[-8.63,22.44]],.777,.497,'box')
  border(s,[[12.73,33.09],[10.12,26.85],[8.62,22.48]],.91,.646)
  for(const [i,z] of [19.6,21.07,22.54,24.01].entries()){
    const row=bed(s,[-1.027,z],[6.519,z-1.07],.873,[19,16,8,13][i],[.291,.406,.754,.489][i])
    if(i===2)peas(row)
  }
  bed(s,[-21.447,11.32],[-15.684,8.51],1.085,8,.731)
  flowers(s,[-7.35,8.931],[-2.82,6.887],-1,.839)
  bed(s,[-32.1,10.8],[-32.32,15.78],.699,9,.499)
  flowers(s,[-35.37,7.53],[-34.738,15.74],-1,1.044)
  flowers(s,[-28.416,5.159],[-20.38,3.821],1,1.022)
  flowers(s,[-12.225,27.651],[-12.225,30.382],-1,.821)
  flowers(s,[-3.201,26.901],[-2.474,32.638],1,.816)
  for(const [x,z,h,t,w] of [
    [-25.42,8.29,13.86,'elm',.985],[-10.66,6.62,12.691,'lime',.951],
    [-33.62,13.55,6.52,'holly',.901],[-18.41,18.05,7.18,'maple',.797],
    [-2.94,9.06,6.72,'orchard',.95],[-13.19,29.36,9.78,'ash',.86],
    [-9.46,25.01,5.92,'orchard',.871],[2.81,16.17,4.83,'orchard',.903],
    [11.28,30.39,6.43,'holly',.832]
  ])standard(s,x,z,h,t,{spread:w})
  for(const [x,z,h] of [[-32.38,17.89,2.33],[-33.42,7.76,1.82],[-28.38,7.12,1.41],
    [-24.67,5.64,1.35],[-20.27,4.81,1.72],[-17.02,4.33,1.29],[-10,10.99,2.29],
    [-7.69,13.11,2.11],[-4.29,11.96,1.82],[1.83,6.92,1.684],[3.37,5.88,2.02],
    [-25.69,23.5,1.663],[-22.13,21.28,1.19],[-19.62,20.44,1.616],[-15.31,29.74,1.863],
    [-10.73,25.01,1.02],[-3.1,20.16,1.396],[6.81,14.83,1.56],[8,18.16,1.94],
    [11.75,31.96,1.47],[11.8,36.68,1.13],[10.27,36.02,1.39],[-6.74,35.91,.98]
  ])shrub(s,x,z,h)
}

// The OS steps round the backs of the public house and the two
// kitchens. Return the wall into the dispensary at the south end.
// The break leads straight to the gap between the house and the wing.
function westernYards(s){
  const a=[-36.702,89.947],b=[-36.94,92.031]
  laneWall(s,[[-37.413,89.172],[-36.573,89.231],a],1.431,{width:.326})
  laneWall(s,[b,[-37.212,94.52],[-37.754,99.308]],1.431,{width:.326,green:[2]})
  wicket(a,b,1)
  gardenWall([[-37.132,86.804],[-36.891,84.271]],1.61,{width:.253,wall:material('brick','#935639')})
  parcel([[-41.037,90.818],[-36.538,89.214],[-37.774,99.281],[-41.114,98.919]],lawn)
  path([[-28.28,91.786],[-36.841,90.982],[-39.111,90.781],[-39.796,95.17],[-40.482,96.821]],1.321,gravelYard)
  path([[-39.111,90.781],[-42.649,90.341],[-42.538,89]],.96,gravelYard)
  bed(s,[-37.571,92.995],[-38.13,98.403],.552,9,.633)
  flowers(s,[-37.648,86.294],[-42.179,85.858],1,.76)
  standard(s,-39.176,97.784,5.961,'orchard',{spread:.77})
  shrub(s,-38.946,98.574,1.382)
  shrub(s,-37.965,94.735,1.117)
  // Follow the Worcester ranges around the turn. Leave the cartways
  // bare and the narrow throat round the end of the stable open.
  parcel([[-42.3,36.68],[-24.26,38.792],[-14.92,51.91],[-25.781,83.303],
    [-37.32,80.382],[-25.651,77.564],[-24.046,60.913],[-31.92,44.42],[-45.314,42.523]],gravelYard)
  parcel([[-52.316,75.167],[-45.193,41.92],[-36.574,43.51],[-44.716,76.761]],gravelYard)
  parcel([[-56.751,78.24],[-51.36,78.93],[-55.612,110.28],[-59.913,110.35]],gravelYard)
  parcel([[-36.1,79.681],[-27.424,80.421],[-31.679,107.47],[-37.252,112.331],
    [-35.824,99.446],[-37.016,93.862],[-36.272,89.072],[-37.619,84.951]],gravelYard)
  path([[-25.861,83.22],[-34.479,81.144],[-45.233,78.061],[-56.162,75.179]],3.954,gravelYard)
  path([[-21.096,47.922],[-25.657,51.664],[-28.604,55.171],[-32.751,58.681],[-35.03,67.74],
    [-33.476,71.192]],1.536,gravelYard)
  bed(s,[-29.241,44.654],[-25.109,45.483],.813,7,.637)
  standard(s,-27.413,47.117,6.83,'maple',{spread:.835})
  shrub(s,-26.11,46.709,1.341)
  border(s,[[-29.961,45.325],[-30.519,48.289],[-30.988,50.171]],.683,.511,'box')
  path([[-31.921,47.925],[-26.38,48.903],[-21.192,49.536]],1.32,gravelYard)
}

export function marketEdges(s){
  laneGardens(s)
  westernYards(s)
  walk([[-18,40],[-12.41,41.98],[14.42,45.23],[21,46.03]],1.464,4)
  walk([[26.21,46.93],[43.36,49.08],[60.49,51.25],[77.84,52.26],[89.91,52.96]],1.827,5)
  walk([[-55.63,110.06],[-37.23,111.83]],2.124,4,.511)
  const hall=run(-55.63,110.06,-37.23,111.83)
  for(const [l,r] of [[-8.539,-2.689],[-2.049,2.049],[2.689,8.539]])
    pavedApron(hall,l,0,r-l,.511,Math.round((r-l)/.81),1,.117,.106)
  walk([[-16.38,128.44],[-28.38,126.93],[-49.05,124.35]],1.394,3)
  // Keep the apron bare between the two paved sides, and carry the
  // compacted earth round to the post line and the school entrance.
  parcel([[-21,42.1],[20,46.27],[89.47,52.68],[89.64,60.37],[75.27,63.21],[-19.42,55.31]],gravelYard)
  parcel([[-38.917,30.129],[-29.85,29.981],[-18.463,27.642],[-18.437,35.26],
    [-14.37,36.826],[-17.52,42.854],[-21.542,46.638],[-31.311,39.482],[-39.811,36.16]],gravelYard)
  parcel([[-18.841,34.879],[-12.11,34.956],[-11.65,36.597],[-16.391,36.868],[-17.711,39.982]],gravelYard)
  path([[-20.934,35.36],[-17.766,34.862],[-16.379,34.831],[-14.646,35.002],[-13.746,34.701]],1.047,gravelYard)
  parcel([[-22,48],[-12,50],[-21.71,109.7],[-31,108.14]],gravelYard)
  parcel([[73.8,60.91],[85.02,59.36],[87.12,109.35],[82.97,114.92],[72.56,110]],gravelYard)
  parcel([[-54.67,110.01],[-35.67,106.21],[73.2,99.42],[80.3,114.11],[21.49,121.19],[-53.99,124.31]],gravelYard)
  path([[23.6,48.39],[24,37.16],[30.8,35.35],[56.1,37.44],[76,39.64],[93.6,39.3]],3.42,gravelYard)
  parcel([[20.14,31.481],[83.99,37.351],[90.987,39.051],[90.47,44.261],
    [60.71,42.78],[26.38,40.72],[22.37,40.579]],gravelYard)
  // Low planting against the blank cheeks of the washhouses. Nothing
  // projects into the cart track running past the stable doors.
  flowers(s,[31.973,41.132],[34.821,41.484],-1,.794)
  flowers(s,[39.936,42.19],[41.467,42.387],-1,.735)
  flowers(s,[49.759,41.162],[51.219,41.342],-1,.783)
  flowers(s,[79.14,43.462],[80.869,43.561],-1,.806)
}
