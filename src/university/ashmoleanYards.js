// Worlledge, Pusey Lane (2022), pp.11–13. Use the narrow drive and
// the unbuilt court at the foot of Alfred Lane in the 1898 extract.
// The Taylorian abuts the garden on the other side of the museum.
// In neither yard can the map determine the wearing surface, planting
// or leaf construction. Reserve the loading width on the museum side.
import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {groundLevel,pi,sides} from '../architecture/range.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {path,parcel,oval,lawn,gravel} from '../landscape/cover.js'
import {standard,shrub} from '../landscape/trees.js'
import {laidHedge} from '../landscape/v2/hedges.js'
import {ivy} from '../landscape/shoots.js'
import {layPaving,firstPebble} from '../survey/flagstones.js'

const iron=material('iron','#353831'),oak=material('wood','#675443')
const green=material('paint','#444d3e'),ashlar=material('ashlar','#d6c29b')
const rubble=material('weatheredAshlar','#ae9676'),brick=material('brick','#994f3c')
const soil={colour:'#6b523e',priority:17,height:0},earth={colour:'#96826a',priority:13,height:0}
const tread={colour:'#a19072',priority:24,height:0}
const coping=stockSection('museum-boundary',[
  [-.5,-.5],[-.429,-.5],[-.408,-.288],[-.387,-.5],[.387,-.5],[.408,-.288],
  [.429,-.5],[.5,-.5],[.5,.12],[.462,.24],[.085,.5],[-.085,.5],[-.462,.24],[-.5,.12]
])(ashlar)

function wall(f,[a,b],[u,v],height){
  const r=Math.hypot(u-a,v-b),n=Math.ceil(r/.746),w=r/n
  const g=placed(f,a,b,Math.atan2(b-v,u-a),0)
  for(let i=0;i<n;i++){
    const x=w*(i+.5),y=groundLevel(g,x,0)+height
    g.box(x,y-height/2-.36,0,w,height+.72,.322,brick)
    g.box(x,y-.139,0,w,.132,.354,rubble)
    g.box(x,y-.041,0,w,.055,.387,brick)
    g.box(x,y+.062,0,w-.005,.155,.461,coping)
  }
  g.obstacle(r/2,0,r,.322)
}

function post(g,x,h,b){
  const y=groundLevel(g,x,0)
  g.box(x,y+h/2-.13,0,b,h+.26,b,rubble)
  for(const [v,t,w] of [[.049,.317,.097],[.227,.051,.068],[h-.229,.061,.039],[h-.044,.13,.111]])
    g.box(x,y+v,0,b+w,t,b+w,ashlar)
  g.box(x,y+h+.113,0,b+.164,.192,b+.164,coping)
  for(let i=1;i<=5;i++)g.box(x,y+.237+(h-.513)*i/6,0,b+.005,.006,b+.005,'#7e6b54')
  g.obstacle(x,0,b+.084,b+.084)
}

function serviceGate(f,a,b,w,h,turn,splay=0){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),half=w/2,pier=.476
  const line=placed(f,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),0)
  const g=placed(line,0,-.387,0,0)
  const deck=[],width=half-.016,n=Math.ceil(width/.137)
  for(const k of sides){
    const x=k*(half+pier/2)
    // Splay the short returns to the common street corners. Neither
    // the pilaster base nor the pier cap can trail over the footway.
    wall(g,[x,0],[k*len/2,.387],h-.298)
    post(g,x,h,pier)
    // Hinge axes clear both faces of the pier. The leaves fold into
    // the yard with the iron straps and their clenched nails exposed.
    const hinge=k*(half-.061),y=groundLevel(g,hinge,0)+.14
    const z=-pier/2-.065
    const leaf=retain(placed(g,hinge,z,k*(pi/2-.023-splay)+turn,y),'yard-gates')
    for(let j=0;j<n;j++){
      const u=k*(j+.5)*width/n
      leaf.box(u,h*.422,0,width/n-.003,h*.841,.042,green)
      leaf.box(u-.5*k*width/n+.009*k,h*.42,.022,.007,h*.826,.006,'#69725d')
    }
    leaf.box(k*width/2,h*.845,0,width+.034,.04,.067,oak)
    leaf.beam(k*.069,.246,-.05,k*(width-.079),h*.841-.291,-.05,.067,oak)
    for(const v of [.218,h*.841-.211]){
      leaf.box(k*width/2,v,-.047,width,.127,.056,oak)
      g.box(x,y+v,-pier/2,.148,.151,.026,iron)
      g.box((x+hinge)/2,y+v+.003,z,(pier/2+.127),.047,.15,iron)
      leaf.cyl(0,v,.009,.041,.041,.132,iron,10)
      leaf.cyl(0,v+.091,.009,.018,.021,.054,iron,10)
      leaf.box(k*.346*width,v,.031,.704*width,.061,.015,iron)
      for(let j=0;j<n;j++){
        const u=k*(j+.5)*width/n
        leaf.ball(u,v,.039,.009,.01,.006,iron)
        if(j%2===0&&j<n*.68)leaf.ball(u,v,-.077,.012,.012,.008,iron)
      }
    }
    const u=k*(width-.111)
    leaf.box(u,.926,.035,.112,.186,.022,iron)
    leaf.cyl(u,.937,.071,.023,.021,.065,iron,10,0,pi/2)
    leaf.box(u-k*.054,.934,.112,.158,.026,.028,iron)
    leaf.obstacle(k*width/2,0,width,.136)
  }
  // A short, closely set entrance makes the transition from raised
  // public flags to the unpaved yard. Grade every course at both ends.
  const rows=13,cols=Math.ceil(w/.168)
  const at=(i,j)=>{
    const x=w*(i/cols-.5),z=-1.648*(1-j/rows)
    return [x,groundLevel(line,x,z)+.019+.105*j/rows,z]
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    deck.push(...at(i,j),...at(i+1,j),...at(i+1,j+1),...at(i,j+1),firstPebble+(i*7+j*4)%9)
  }
  layPaving(line,deck)
}

function garden(s,f){
  const survey=pts=>pts.map(([x,z])=>f.survey(x,z))
  const walk=(pts,w,c)=>path(survey(pts),w,c)
  const fence=[[8.504,-36.422],[13.694,-28.564],[27.172,-28.874],[27.681,-18.391]]
  // The back wall of Alfred's shop store completes the north run.
  wall(f,fence[0],fence[1],2.132)
  wall(f,fence[2],fence[3],2.132)
  // A short set-back entry between No.73 and the plinth precedes
  // the library extension. Leave the street return unoccluded.
  serviceGate(f,[41.13,-12.3],[37.961,-17.244],2.261,2.36,-.181,.389)
  parcel(survey([[8.991,-12.106],...fence,[37.961,-17.244],[41.13,-12.3],[23.93,-12.3],[23.93,-12]]),lawn)
  parcel(survey([[37.961,-17.244],[41.13,-12.3],[23.93,-12.3],[23.93,-18.015]]),earth)
  walk([[39.54,-14.77],[38.17,-13.882],[37.05,-14.173],[35.805,-15.259],[29.361,-15.512],[25.903,-15.07],[22.084,-14.92],
    [21.11,-15.742],[20.574,-24.768],[20.07,-25.953],[17.46,-26.682]],1.433)
  walk([[23.976,-15.062],[23.384,-16.693],[23.149,-22.575],[22.47,-24.376],[20.552,-24.909]],.846)
  // A second, utilitarian path runs outside that enclosure from Alfred
  // Lane, all the way to the gallery door on the eastern return.
  walk([[7.447,-46.628],[7.58,-35.462],[7.666,-27.311],[7.648,-21.523],[7.657,-12.01]],1.8,tread)
  walk([[6.467,-21.523],[7.75,-21.523]],2.32,gravel)
  for(const pts of [[[24.544,-17.672],[24.558,-23.434],[23.806,-25.31]],
    [[14.271,-14.776],[18.997,-14.787],[19.645,-15.481],[19.51,-20.984]],
    [[10.237,-19.751],[10.04,-25.683]]])
    laidHedge(s,survey(pts),.646,{species:'box',management:'formal',obstacle:false,width:.437})
  for(const [x,z,h,kind,spread] of [[13.239,-18.565,6.318,'maple',.847],[23.491,-26.698,5.731,'holly',.79],
    [26.119,-20.28,4.639,'hazel',.651],[33.76,-16.911,2.447,'holly',.746]]){
    standard(s,...f.survey(x,z),h,kind,{spread})
    oval(...f.survey(x,z),1.02,.75,-f.yaw,soil)
  }
  for(const [x,z,r,h] of [[11.103,-24.84,1.319,1.56],[15.106,-16.055,.867,1.172],
    [26.154,-22.835,.716,1.49],[37.496,-16.758,.627,.897],[11.71,-14.175,.726,.91]]){
    oval(...f.survey(x,z),r+.247,r*.79,-f.yaw,soil)
    for(let j=0;j<11;j++){
      const a=2.4*j,d=r*Math.sqrt(j/11)
      shrub(s,...f.survey(x+Math.sin(a)*d,z+Math.cos(a)*d*.71),h*(1-.469*d/r))
    }
  }
  const rear=placed(f,16.49,-12,pi,0)
  ivy(rear,[[2.98,1.141,.048,1.18,2.02],[3.679,3.834,.041,.652,1.191],[.86,.313,.04,1.867,.961]])
}

function west(s,f){
  const survey=pts=>pts.map(([x,z])=>f.survey(x,z))
  const walk=(pts,w,c)=>path(survey(pts),w,c)
  parcel(survey([[-52.11,-27.18],[-51.42,-8.7],[-45.305,-9.433],[-45.075,19.658],
    [-39.21,21.42],[-39.21,-27.18]]),earth)
  serviceGate(f,[-45.075,19.658],[-39.21,21.42],4.18,2.449,.287)
  const drive=[[-42.15,20.62],[-42.314,17.294],[-42.35,-5.87],[-42.82,-10.23],[-44.885,-15.559],
    [-45.27,-18.971],[-45.16,-21.44]]
  walk(drive,3.439,gravel)
  for(const k of sides)walk(drive.map(([x,z],i)=>[x+k*.829,z-(i>3?k*.232:0)]),.207,tread)
  walk([[-42.288,-11.61],[-41.21,-13.654],[-39.21,-14.125]],2.276,gravel)
  walk([[-45.27,-18.971],[-49.058,-20.963],[-49.36,-25.931],[-41.331,-25.95],[-40.724,-23.162]],1.224)
  walk([[-52.93,-33.51],[-52.15,-33.51]],2.28,tread)
  const flank=placed(f,-39.21,3.6,-pi/2,0)
  ivy(flank,[[-11.732,1.741,.205,.77,2.48],[-10.789,4.411,.207,.53,1.617],
    [-9.27,.943,.21,1.885,1.38],[-1.863,.157,.205,1.069,.93],
    [7.774,1.874,.19,.882,2.235],[6.111,3.49,.196,.666,1.37]])
  for(const [x,z,h,kind,spread] of [[-48.711,-12.611,5.596,'holly',.792],
    [-50.44,-18.241,4.366,'hazel',.645],[-41.895,-21.851,4.524,'maple',.639]])
    standard(s,...f.survey(x,z),h,kind,{spread})
  for(const [x,a,b,h] of [[-44.656,-7.91,15.893,1.086],[-39.79,6.851,14.936,.79],[-39.817,-9.478,-4.174,.677],
    [-50.81,-24.79,-11.222,1.281]]){
    const n=Math.ceil((b-a)/.498)
    parcel(survey([[x-.412,a],[x-.412,b],[x+.412,b],[x+.412,a]]),soil)
    for(let i=0;i<n;i++){
      const v=a+(i+.5)*(b-a)/n
      shrub(s,...f.survey(x+.083*Math.sin(i*2.4),v),h*(.741+.33*Math.cos(i*.793)))
    }
  }
}

export function yards(s,f){
  west(s,f)
  garden(s,f)
}
