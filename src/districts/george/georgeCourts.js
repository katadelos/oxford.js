import {run,face,groundLevel,sides,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {gardenWall,gatePier,border} from '../west/newRoadEdges.js'
import {pavedApron} from '../../survey/pavedApron.js'

const earth={colour:'#776249',height:0,priority:26},clinker={colour:'#a19480',height:0,priority:16}
const brick=material('brick','#9b503c'),wood=material('wood','#514535'),iron=material('iron','#333432')

// Low brick edging laid across the bed. Each end returns to the
// opposite row. Use the outside course as the planting limit.
function bed(s,a,b,width,heights){
  const f=run(...a,...b),l=f.w/2,r=width/2
  parcel([[-l,-r],[l,-r],[l,r],[-l,r]].map(p=>f.survey(...p)),earth)
  for(const k of sides){
    for(const [g,w] of [[face(f,0,k*r),f.w+.109],[face(f,k*l,0,pi/2),width-.109]]){
      const n=Math.ceil(w/.224),d=w/n
      for(let i=0;i<n;i++){
        const x=(i+.5)*d-w/2
        g.box(x,groundLevel(g,x,0)+.014,0,d-.006,.176,.108,brick)
      }
    }
  }
  for(const [i,h] of heights.entries()){
    const x=f.w*((i+.5)/heights.length-.5)
    shrub(s,...f.survey(x,Math.sin(i*2.63)*width*.173),h)
  }
}

// Walk through the gateway. The smaller board at the hinge side
// clears the heel of the post, and both straps end in a return.
function wicket(a,b,hand){
  const f=run(...a,...b)
  for(const k of sides)gatePier(f,k*f.w/2,1.543,.321)
  const leaf=face(f,hand*(f.w/2-.215),-.212,-hand*pi/2)
  const w=f.w-.437,x=-hand*w/2,y=groundLevel(leaf,x,0)
  const n=Math.round(w/.122)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*w/n
    leaf.box(u,y+.716,0,w/n-.005,1.301,.046,wood)
  }
  for(const v of [.314,1.163]){
    leaf.box(x,y+v,-.052,w,.126,.067,wood)
    leaf.box(x*.65,y+v,.031,w*.66,.051,.017,iron)
    leaf.cyl(0,y+v,.053,.026,.026,.125,iron,10)
    for(const r of [.081,.251,.464,.579])leaf.cyl(-hand*w*r,y+v,.044,.012,.012,.013,iron,8,0,pi/2)
  }
  leaf.beam(0,y+.362,-.057,2*x,y+1.116,-.057,.076,wood)
  leaf.box(x,y+1.384,0,w+.026,.051,.087,wood)
  leaf.obstacle(x,0,w,.139)
}

// OS 1900, AHC/10169 fig. 3 and OA Worcester Street fig. 10.
// Keep both approaches beside the coach works open. The setback by
// the chapel makes a very shallow plot broken by its buttresses.
// Planting, gate positions and the divisions under the text inferred.
export function chapelGround(s,f,w,vestry,choir){
  const l=-w/2+3.74,r=w/2+5.31
  const front=[f.survey(l,1.032),f.survey(l,1.579),f.survey(r,1.579),f.survey(r,-2.273)]
  gardenWall(front,.492,{width:.297,rails:.833})
  for(const [x,z] of [[l,1.457],[r-.131,1.452]])gatePier(face(f,x,z),0,1.449,.319)
  pavedApron(f,-w/2+.263,1.027,3.158,.831,4,2,.114,.095)
  const step=(w-.72)/5
  for(let i=1;i<5;i++){
    const x=-w/2+.36+(i+.5)*step
    bed(s,f.survey(x-1.481,.838),f.survey(x+1.481,.838),.643,[.43,.64,.474,.765,.56,.439])
  }
  bed(s,f.survey(w/2+.547,.729),f.survey(r-.864,.729),.717,[.65,.823,1.051,.854,.72,.501,.632])
  border(s,[f.survey(w/2+.851,-.537),f.survey(r-1.18,-.537)],.576,.512,'box')
  shrub(s,...f.survey(r-.982,-1.226),1.667)
  const west=vestry.north.survey(-vestry.north.w/2+.141,0)
  const east=choir.north.survey(-choir.north.w/2+.132,0)
  const a=[38.451,121.604],b=[58.83,118.74],hinge=[46.73,120.442],latch=[48.674,120.167]
  parcel([west,a,b,east,[55.906,127.512],[39.17,130.266]],lawn)
  gardenWall([west,a,hinge],.676,{rails:.721,green:true})
  gardenWall([latch,b,east],.676,{rails:.721,green:true})
  wicket(hinge,latch,-1)
  path([[47.574,117.094],[47.689,120.404],[47.992,124.613],[48.432,126.284]],1.476)
  // Take the west branch right up to the vestry step. Return the
  // other under the nave lights, short of the projecting buttresses.
  const vestryStep=vestry.east.survey(0,.654)
  for(let i=0;i<3;i++){
    const d=.854-i*.273
    vestry.east.box(0,.059+i*.123,d/2,1.456-i*.117,.128,d,material('ashlar','#b7a487'))
  }
  path([vestryStep,[41.194,126.911],[47.992,124.613],[56.547,123.508],
    [57.291,125.756],[52.77,126.104],[48.432,126.284]],1.213)
  border(s,[[39.566,122.458],[45.621,121.631]],.663,.51,'box')
  border(s,[[49.74,121.123],[57.557,120.02]],.784,.49,'box')
  for(const [x,z,h,species] of [[42.116,124.052,5.799,'holly'],[54.471,121.767,7.26,'lime'],
    [57.562,121.746,4.117,'yew']])standard(s,x,z,h,species,{spread:.694})
  for(const [x,z,h] of [[40.1,124.89,1.261],[40.27,123.931,1.446],[42.732,123.764,.977],
    [56.294,121.083,1.432],[56.97,121.836,.938],[58.74,123.77,1.211],[58.49,122.404,1.437]])
    shrub(s,x,z,h)
  ivy(vestry.west,[[-.812,1.563,.093,.451,1.429],[-.658,2.991,.072,.514,.731]])
  // The old loading court needs a direct run from the market. Keep
  // the foreground of the upper taking-in door free of branches.
  parcel([[58.467,116.646],[76.639,114.033],[79.619,129.718],[62.306,133.346]],clinker)
  path([[64.213,115.256],[65.593,122.493],[67.011,128.166],[69.985,125.617]],2.113)
  path([[36.99,147.9],[35.723,138.72],[35.547,134.727],[35.103,127.654],[35.334,122.54],[36.011,117.27]],1.328,clinker)
  bed(s,[61.432,120.402],[62.821,126.051],.996,[.886,1.313,.794,1.592,1.249,1.537,.909])
  standard(s,62.461,124.468,5.694,'maple',{spread:.717})
}

// The pump faces Bown's Yard, POX0102908 (1893), without a secure
// camera position. No private enclosure across the market approach.
// The narrow court inside the Society return gets the kitchen plots.
export function societyGround(s,annex,wash,rooms){
  parcel([[78.722,116.406],[87.036,116.957],[86.982,137.037],[82.526,137.832]],clinker)
  parcel([[85.692,117.541],[104.571,113.042],[107.061,120.594],[86.019,125.137]],clinker)
  path([[84.153,115.372],[84.693,118.408],[87.931,118.661],[88.959,123.313]],1.077)
  const a=wash.north.survey(wash.north.w/2,0),b=rooms.west.survey(-rooms.west.w/2,0)
  const hinge=[87.672,119.509],latch=[89.389,119.163]
  gardenWall([a,hinge],1.325,{width:.261,wall:brick})
  gardenWall([latch,b],1.325,{width:.261,wall:brick})
  wicket(hinge,latch,1)
  bed(s,[86.979,121.001],[87.589,123.464],.583,[.471,.73,.851,.614,.734])
  bed(s,[89.901,120.003],[90.407,121.952],.559,[.627,.746,.589,.737])
  ivy(annex.west,[[3.754,1.626,.072,.437,1.428],[3.716,3.081,.073,.639,.629]])
  // Spare margins by the successive shop backs, away from the narrow
  // strip by the school door.
  path([[96.139,119.668],[100.927,118.846],[106.352,116.056],[109.781,111.044]],1.237)
  bed(s,[98.849,116.074],[103.317,113.924],.862,[.986,1.215,1.163,.881,.757,1.034,.818])
  standard(s,100.285,115.281,5.877,'orchard',{spread:.69})
  bed(s,[85.582,134.271],[85.264,132.751],.477,[.47,.617,.489,.451])
}

// Bellamy POX0102983, POX0102905, 1899. Low rubble screen behind
// the street edge and a small working yard. Rear plantings and the
// precise divisions here are local inferences. Keep a continuous
// walk from Gloucester Street via the dairy to the back of the stage.
export function theatreGround(s){
  parcel([[185.9,113.92],[196,109.61],[193.15,101.05],[191.42,95.22],[190.16,92.24],
    [187.6,81.62],[179.36,82.19],[171.93,80.52],[161.62,82.64],[161.78,86.71],
    [180.61,84.96],[182.1,93.25],[184.54,103.54]],gravel)
  parcel([[137.02,112.62],[154.88,110.85],[153.81,103.57],[140.04,104.06]],gravel)
  path([[132.616,125.614],[135.131,119.829],[135.729,115.463],[135.594,113.442],
    [138.223,111.933],[146.113,108.914],[150.5,105.16],[151.41,97.12]],1.361)
  path([[146.113,108.914],[141.451,109.314],[138.193,110.984]],1.09)
  const store=[138.696,103.114],a=[137.871,108.334],hinge=[143.448,106.219],latch=[145.592,105.407]
  const b=[149.882,103.777],end=[149.268,99.165]
  gardenWall([store,a,hinge],1.272,{green:true,width:.332})
  gardenWall([latch,b,end],1.272,{green:true,width:.332})
  wicket(hinge,latch,-1)
  path([[146.113,108.914],[144.458,105.772],[143.667,102.411]],1.072)
  bed(s,[138.916,107.038],[142.567,105.675],.907,[1.165,.717,.932,.886,1.342,.824])
  bed(s,[145.969,104.447],[148.826,103.368],.84,[.554,.763,1.052,.813,.554])
  standard(s,140.682,105.977,5.995,'lime',{spread:.744})
  standard(s,147.061,102.413,4.237,'orchard',{spread:.787})
  // Plant the blind brick and stone angle, well outside the line of
  // the scenery dock and the three loading doors opposite.
  bed(s,[181.041,89.045],[182.598,95.282],.915,[.947,.684,1.296,1.516,.722,1.24,.773,.624])
  standard(s,181.838,92.476,5.498,'holly',{spread:.666})
  bed(s,[193.489,94.085],[197.443,92.753],.729,[.62,.939,.848,1.006,.762,.437])
  shrub(s,192.746,94.334,1.893)
  parcel([[198.731,90.137],[229.274,81.872],[230.741,87.665],[200.662,92.613]],clinker)
}
