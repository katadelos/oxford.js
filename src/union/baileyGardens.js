import {frontage,old,dress,iron} from './streetFabric.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {picket,scroll} from '../architecture/craft/wrought.js'
import {ivy} from '../landscape/shoots.js'
import {shrub,standard} from '../landscape/trees.js'
import {lawn,gravel,parcel,path} from '../landscape/cover.js'
import {pavedApron} from '../survey/pavedApron.js'

// 1909. Plot lines on the 25-inch OS. The aerial on p.5 of the
// St Peter's Hall Heritage Impact Assessment (1920 view from west)
// puts the darkest crowns under Wesley's south aisle and to either
// side of the rectory. Species and nursery beds are interpretations.
// The paths on the later college lawn aren't garden boundaries.
const rubble=material('rubble','#af9f87'),lime=material('weatheredAshlar','#b9aa91')
const coping=stockSection('bailey-coping',[[-.5,-.5],[.5,-.5],[.49,-.201],
  [.416,.098],[.304,.332],[.135,.463],[-.037,.5],[-.218,.419],
  [-.375,.223],[-.472,-.036]])(lime)
const kerb=stockSection('bailey-kerb',[[-.5,-.5],[.5,-.5],[.5,.103],[.394,.482],
  [.31,.5],[-.31,.5],[-.394,.482],[-.5,.103]])(dress)
const faceStone=stockLoft('bailey-face-stone',[-.5,-.466,.466,.5].map(x=>{
  const joint=Math.abs(x)===.5?.101:0
  return [[x,-.5,-.5],[x,-.5,.191-joint],[x,-.421,.5-joint],
    [x,.412,.463-joint],[x,.5,.183-joint],[x,.5,-.5]]
}))
const shades=['#ad9d82','#baa886','#b7a788','#aa997e','#bfae92'].map(c=>faceStone(material('rubble',c)))
const loam={colour:'#6c5e40',height:.038,priority:5}
const hoggin={...gravel,colour:'#baac92',priority:13}

// Random rubble in low lifts with through-stones in the top. In
// POX0012693/4 the coping above the lane is a row of blunt uprights,
// with little projection over the two faces. Keep the variation in
// head width but the same bed, with a continuous mortar core below.
function enclosure(s,A,B,base,growth=[]){
  const f=frontage(s,A,B),w=f.w
  f.box(0,base/2-.386,0,w+.015,base+.774,.364,rubble)
  f.obstacle(0,0,w,.402)
  for(const k of sides){
    const g=face(f,0,k*.171,k<0?pi:0)
    let y=base
    for(let i=0;y>-.39;i++){
      const h=[.157,.219,.116,.153,.144,.266,.113,.123,.174,.247][i%10]
      const n=Math.ceil(w/(h*1.427+.18))
      let x=-w*.5
      for(let j=0;j<n;j++){
        const t=(i*7+j*3+j*j+Math.floor(j/2)+k+19)%11
        const u=j===n-1?w*.5:w*((j+1)/n-.5)+.016*(t-5)
        g.box((x+u)/2,y-h/2,0,u-x-.009,h-.009,.065+.0029*t,shades[(i+t)%5])
        x=u
      }
      y-=h
    }
  }
  const n=Math.round(w/.164)
  let x=-w/2
  for(let j=0;j<n;j++){
    const u=j===n-1?w/2:w*((j+1)/n-.5)+.006*((7*j+j*j)%9-4)
    const h=.205+.004*((j*j+3*j)%11)
    f.box((x+u)/2,base+h/2-.007,0,u-x-.008,h,.43,coping)
    x=u
  }
  for(const [station,width,height] of growth){
    const x=w*(station-.5)
    ivy(f,[[x,base-height/2,.212,width*.59,height/2],[x,base+.075,.209,width,.227],
      [x+.078,base+.216,.054,width*.78,.131],[x+.175,base-.215,-.211,width*.75,.482]])
  }
}

// Carry the rail through a thicker square standard. The two little
// raking stays return to holes on the inside face of the plinth.
function ironScreen(s,A,B){
  const f=frontage(s,A,B),w=f.w,n=Math.round(w/2.43),span=w/n
  const y=.479
  f.box(0,-.113,0,w,1.004,.372,old)
  f.obstacle(0,0,w,.371)
  for(let i=0;i<n;i++){
    const g=face(f,(i+.5)*span-w/2,0)
    const bars=Math.round(span/.147)
    for(let j=-1;j<=1;j++)g.box(j*span/3,y-.035,0,span/3-.006,.138,.426,kerb)
    for(let j=1;j<bars;j++)
      picket(g,{x:span*(j/bars-.5),y:y+.025,height:1.214,tip:.132,twisted:false,colour:iron})
    for(const level of [.615,1.433,1.514])g.box(0,level,0,span,.031,.049,iron)
  }
  for(let i=0;i<=n;i++){
    const g=face(f,span*i-w/2,0)
    g.box(0,1.075,0,.048,1.213,.049,iron)
    g.box(0,.532,0,.108,.056,.123,iron)
    g.beam(0,1.218,-.018,0,.508,-.158,.021,iron)
    g.box(0,.509,-.153,.067,.026,.063,iron)
    for(const z of [-.016,.016])g.ball(0,.522,-.151+z,.007,.006,.007,iron)
    for(const v of [1.383,1.594])g.cyl(0,v,0,.049,.043,.074,iron,8)
    g.ball(0,1.689,0,.058,.067,.058,iron)
    g.cyl(0,1.782,0,.001,.043,.123,iron,8)
    for(const k of sides)if(i+k>=0&&i+k<=n)
      scroll(g,{x:k*.072,y:1.333,radius:.064,start:-pi/2,hand:k,to:[0,1.077,0],colour:iron})
  }
}

function group(s,trees){
  for(const [x,z,h,species,spread=1] of trees)standard(s,x,z,h,species,{spread})
}

// Work along the bed instead of accumulating bulbs at each trunk.
// The low lip stays on the path side, with taller shrubs against the wall.
function border(s,A,B,depth,heights){
  const f=frontage(s,A,B),n=heights.length
  parcel([A,B,f.survey(f.w/2,depth),f.survey(-f.w/2,depth)],loam)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),h=heights[i]
    if(!h)continue
    shrub(s,...f.survey(x,depth*(i%3===0?.51:.39)),h)
    if(depth>1.24){
      shrub(s,...f.survey(x+.247,depth*.814),.442+.104*(i%4))
      shrub(s,...f.survey(x-.172,depth*.73),.605+.14*((i+2)%3))
    }
  }
}

function terminal(s,A,B,height,width=.457){
  const f=frontage(s,A,B),g=face(f,-f.w/2,0)
  g.box(0,height/2-.251,0,width,height+.502,width,lime)
  g.obstacle(0,0,width,width)
  for(const [y,h,d] of [[.16,.359,.074],[.395,.071,.051],[height-.208,.056,.032],
    [height-.068,.124,.064],[height+.06,.143,.112]])
    g.box(0,y,0,width+d,h,width+d,old)
  g.box(0,height+.165,0,width+.066,.112,width+.072,kerb)
}

function wesley(s){
  const end=[101,229.36],elbow=[115.12,223.16],corner=[133.93,218.021]
  parcel([[101.89,222.07],[130.31,210.88],corner,elbow,end],lawn)
  terminal(s,end,elbow,1.682,.448)
  ironScreen(s,end,elbow)
  ironScreen(s,elbow,corner)
  ironScreen(s,corner,[130.563,210.89])
  border(s,[115.14,222.99],[101.28,229.081],1.735,[1.32,1.573,1.82,1.06,.84,1.31,0,.96,1.66,1.11,1.62,1.33,1.15])
  border(s,[133.69,217.875],[115.16,222.952],1.853,[1.85,1.43,1.63,1.02,.94,1.14,0,.83,.76,.58,1.21,1.61,1.83,1.42,1.32,1.09,1.672,2.04,1.31])
  group(s,[[104.1,225.66,6.841,'holly'],[110.76,221.738,10.381,'lime',.882],
    [119.62,219.313,5.804,'hazel',.728],[125.792,216.035,11.253,'elm',.838],
    [131.912,216.53,3.986,'holly',.81]])
  path([[130.96,212.159],[125.482,214.455],[113.892,219.371],[102.284,224.356]],1.046,hoggin)
}

function rectory(s){
  const corner=[115.7,226.1],elbow=[125.891,223.442]
  terminal(s,[95,235],corner,2.217,.501)
  terminal(s,elbow,corner,2.081)
  terminal(s,[111.229,260.167],[106,249.6],1.908)
  terminal(s,[97.6,253.9],[106,249.6],1.869)
  terminal(s,[119.8,297.4],[143.312,289.179],1.911)
  enclosure(s,corner,[95,235],1.835,[[.133,1.517,1.53],[.373,1.036,.719],[.839,2.173,1.092]])
  enclosure(s,elbow,corner,1.835,[[.364,1.642,.929],[.744,.913,1.424]])
  enclosure(s,[125.397,227.759],elbow,1.746)
  enclosure(s,[97.6,253.9],[106,249.6],1.632,[[.328,1.184,.853]])
  enclosure(s,[106,249.6],[111.229,260.167],1.632,[[.347,1.973,1.433]])
  parcel([[95,235],corner,elbow,[125.6,227.58],[134.58,244.13],[111.463,255.49],[106,249.6],[97.6,253.9]],lawn)
  border(s,[95.12,235.203],[115.695,226.343],2.59,[1.352,1.688,2.13,1.328,.97,1.17,0,1.063,1.214,1.57,1.64,1.48,1.934,1.09,1.391,1.608,1.23])
  border(s,[115.695,226.343],[125.621,223.74],1.39,[1.11,1.47,1.618,1.571,1.307,1.07,1.42,1.17,.829,1.078])
  border(s,[110.97,259.884],[105.871,249.734],1.86,[.73,1.14,1.046,1.083,.85,1.47,1.65,1.824,1.34,1.563,1.732])
  border(s,[105.7,249.51],[97.82,253.6],1.37,[1.033,1.546,1.174,.86,.631,1.762,1.247,1.432,1.396])
  group(s,[[101.264,237.38,11.777,'lime'],[110.11,231.98,14.72,'elm',.958],
    [119.33,227.167,5.152,'holly'],[103.914,247.316,6.873,'orchard',.91],
    [117.246,245.89,9.636,'beech',.843],[114.613,252.993,4.503,'hazel',.74]])
  // The turn of the carriage entrance leaves a widening triangle
  // against the two wings. Gravel only flares out at the steps.
  parcel([[125.6,227.58],elbow,[134,221],[136.01,223.44],[144.05,244.5],[134.58,244.13]],lawn)
  parcel([[128.522,232.977],[131.664,231.673],[134.457,233.634],[138.98,232.069],
    [140.774,235.944],[134.649,236.36],[132.156,239.574]],hoggin)
  group(s,[[133.196,224.744,6.39,'holly',.915],[137.695,241.697,5.896,'maple',.809]])
  border(s,[126.763,223.482],[133.71,221.657],1.269,[1.52,1.649,1.942,1.661,.914,.93,1.15,1.26])
  border(s,[143.678,244.131],[135.207,243.741],1.14,[.752,1.278,1.27,1.04,.764,.723,1.106,1.22,1.124])
}

function churchyard(s){
  parcel([[110.944,257.73],[141.16,244.535],[144.949,246.022],[151.7,265.6],
    [139.3,271.6],[145.5,287.35],[119.8,297.4],[106.284,266.755]],{...lawn,colour:'#778c4b'})
  parcel([[114.5,283.673],[139.63,273.842],[144.94,287.39],[119.8,297.4]],hoggin)
  enclosure(s,[119.8,297.4],[143.312,289.179],1.691,[[.156,1.741,1.267],[.372,1.223,1.537],[.673,2.143,.71]])
  group(s,[[142.29,247.785,8.182,'lime',.826],[149.116,263.757,4.416,'holly',.881],
    [138.786,287.649,4.587,'holly',.818],[130.448,290.751,6.089,'lime',.77]])
  border(s,[145.83,249.149],[148.653,257.108],.722,[.592,.817,.946,.899,.624,.472,.682,.526,.741,.883,.556])
  border(s,[149.55,260.21],[151.284,265.251],.771,[.819,.685,.722,.818,.971,.784,.882])
  border(s,[131.127,272.984],[136.071,270.878],1.064,[.972,1.213,1.722,1.356,.973,.834,.725,.638])
  border(s,[142.368,289.218],[120.052,297.003],1.597,[.983,1.169,1.324,1.546,.823,.619,1.557,1.693,1.221,1.927,2.147,1.473,1.319,1.031,1.577,2.223,2.156,1.511,1.693,1.011])
  terminal(s,[144.05,244.5],[145,246],1.403,.337)
  terminal(s,[145,246],[144.05,244.5],1.956,.338)
  terminal(s,[151.7,265.6],[149.8,260],1.957,.341)
  const f=frontage(s,[124.85,272.831],[128.785,271.004])
  pavedApron(f,-1.505,.008,3.01,.719,4,1,.085,.062)
  pavedApron(f,-2.17,.727,4.34,1.597,6,2,.062,.051)
  path([[122.15,278.283],[120.051,280.573],[119.312,282.659],[119.384,283.582]],1.627,hoggin)
}

export function baileyGardens(s){
  wesley(s)
  rectory(s)
  churchyard(s)
}
