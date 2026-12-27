import * as T from 'three'
import {groundLevel} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {mitres} from '../../survey/streetProfile.js'
import {random} from '../../landscape/v2/wood.js'
import {mouldings} from '../../architecture/nearby.js'
import {path,parcel,oval} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {standards,thorn,wet,bite,drift} from './widfordFields.js'
import {fieldWall,gate} from './swinbrookWalls.js'

// Swinbrook 1913. NLS OS 25-inch SP2812 marks the upper Ford along
// the lane and a second Ford where the stream crosses the bend by the
// school. Each has a separate F.B. The sheet doesn't give water depth,
// bed material or seasonal discharge. Let the metalling show through
// low, irregular tongues of wet gravel, keeping the road on its grade.
const gravel=new T.MeshLambertMaterial({vertexColors:true})
const bed=['#a99372','#907f5b','#627265','#69776a','#897958','#aa9874'].map(c=>new T.Color(c))
const flint=['#bca789','#8c806a','#75654b'].map(c=>new T.Color(c))
function wash(line,width){
  path(line,width+1.23,{colour:'#938462',height:0,priority:18})
  const [a,b]=line[0],f=site(0,0,a,b),draw=mouldings(f,80)
  const offsets=mitres(line),rand=random(a*23+b)
  // Join the bend with a single cross-section. The trickle shifts
  // between the wheels. The gravel is widest on the opposite side.
  const vertices=[],colours=[],indices=[]
  let distance=0
  for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v
    const len=Math.hypot(dx,dz),n=Math.ceil(len/.43)
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,s=distance+t*len
      const [nx,nz]=offsets[i-1].map((k,m)=>k+t*(offsets[i][m]-k))
      const fade=Math.min(1,s/1.5,i===line.length-1?(1-t)*len/1.5:1)
      const r=width*(.42+.08*Math.sin(1.3*s)+.17*rand())
      const offset=.21*Math.sin(.92*s)+.09*Math.cos(.47*s)
      const trickle=.09+.15*(1+Math.sin(1.31*s))+.11*rand()
      function point(side,h,along=0){
        const x=u-a+t*dx+nx*side-nz*along,z=v-b+t*dz+nz*side+nx*along
        return [x,groundLevel(f,x,z)+h*fade-.014*(1-fade),z]
      }
      const low=Math.max(-r*.88,offset-trickle),high=Math.min(r*.88,offset+trickle)
      const row=[point(-r,-.018),point((-r+low)*.5,.018),point(low,.018),
        point(high,.018),point((r+high)*.5,.016),point(r,-.018)]
      for(let k=0;k<row.length;k++){
        const m=vertices.length/3,h=bed[k],tone=.88+.21*rand()
        vertices.push(...row[k])
        colours.push(h.r*tone,h.g*tone,h.b*tone)
        if(k&&m>=6)indices.push(m-7,m-6,m,m-7,m,m-1)
      }
      if(fade<.8)continue
      for(let m=0;m<3;m++){
        const side=(rand()<.5?-1:1)*(.15+.67*rand())*r,d=.03+.084*rand(),l=rand()*.28
        const crown=point(side,.021+d*.32,l)
        draw(flint[m],point(side-d,.008,l),point(side,.008,l-d),crown,point(side,.008,l+d))
        draw(flint[1],point(side+d,.008,l),point(side,.008,l+d),crown,point(side,.008,l-d))
      }
    }
    distance+=len
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const shingle=new T.Mesh(geometry,gravel)
  shingle.receiveShadow=true
  f.add(shingle)
}

function fords(g){
  const channels=[
    // Pump house to the race in 128. Fulbrook owns the spring heads.
    [[-22906,-6314],[-22905,-6309],[-22911,-6303],[-22916,-6300],[-22919,-6292]],
    // Below the smithy yard, keep the water trough on the dry side.
    [[-22877,-6010],[-22872,-5993],[-22875,-5981],[-22878,-5970],
      [-22885,-5958],[-22890,-5951.33]],
    // Rejoin the ditch beside villageRoad at the bend above 107a.
    [[-22940,-5770],[-22936,-5764],[-22932,-5752],[-22928,-5731],
      [-22924,-5716],[-22923,-5708],[-22922,-5704]]
  ]
  const paths=[
    {points:[[-22902,-6307],[-22905,-6309],[-22910,-6312],[-22918,-6314]],width:1.35,bridgeAt:1},
    {points:[[-22898,-5962],[-22895,-5956],[-22891,-5950],[-22888,-5946],[-22892,-5941]],width:1.52,bridgeAt:2},
    {points:[[-22937,-5698],[-22931,-5705],[-22923,-5708],[-22917,-5709],
      [-22911,-5702],[-22907,-5690]],width:1.47,bridgeAt:2}
  ]
  // The head of the northern ford meets the boards at the end
  // of the cut. The other two bridges cross it inside the run.
  // Cut the banks back either side so the spoil clears the planks.
  const gaps=[[[5.1,4.2]],[],[[64.82,3.5]]]
  farmlandV2(g,{paths,boundaries:channels.map((points,i)=>
    ({id:'swinbrook-ford-'+i,kind:'ditch',points,gaps:gaps[i]}))})
  wash([[-22891,-5950],[-22894,-5947],[-22892,-5930],[-22893,-5914],[-22899,-5898],[-22907,-5891]],1.65)
  wash([[-22922,-5705],[-22921,-5700],[-22916,-5696],[-22911.5,-5690],[-22911,-5688.5],[-22911.6,-5687],[-22914,-5684]],2.41)
  drift([[-22909,-5893],[-22910,-5885]],'rush')
  drift([[-22915,-5688],[-22912,-5676]],'rush')
  drift([[-22932,-5745],[-22928,-5729],[-22926,-5718]],'rush')
  // The two small crowns seen above the school wall in Elford
  // POX0165967 (15 May 1906). Their exact stations and species are
  // uncertain. POX0579987 leaves a plain grazed slope below them.
  standards(g,[['ash',-22875,-5750,10.7],['oak',-22826,-5781,9.8],
    ['willow',-22911,-5871,6.83],['pollard',-22884,-5948,6.03],
    ['willow',-22908,-6078,6.54],['alder',-22938,-5753,6.8],
    ['hazel',-22935,-5750,3.8]])
  // The same division crosses the slope well above the playground.
  // End it at the turn of the existing hedge. Keep the ford open.
  fieldWall([[-22855,-5795],[-22878,-5823],[-22894,-5869]],.87)
  drift([[-22862,-5699],[-22881,-5694]])
}

// Spring 59/60. The lower end turns west into the long round-ended
// cut above parcel 58. Interpret it as a rush-fringed collecting ditch.
// The dotted east-west path crosses at grade between two turf lips.
function springMead(g){
  const spring=[[-23345,-5728],[-23343,-5712],[-23334,-5701],[-23336,-5681],
    [-23338,-5674],[-23333,-5628],[-23336,-5611],[-23388,-5594]]
  farmlandV2(g,{parcels:[],paths:[],boundaries:[
    {id:'swinbrook-spring-mead',kind:'ditch',points:spring,gaps:[[66,5.1]]}
  ]})
  path([[-23338,-5609],[-23386,-5593]],11.4,wet)
  path([[-23338,-5609],[-23386,-5593]],6.1,{colour:'#636b3b',height:.26*current.growth,priority:-3})
  drift([[-23344,-5611],[-23367,-5604],[-23386,-5597]],'rush')
  standards(g,[['willow',-23352,-5726,5.3],['alder',-23338,-5732,8.9],
    ['hazel',-23341,-5717,4.5],['alder',-23414,-5466,8.2],
    ['pollard',-23367,-5479,6.1],['willow',-23160,-5471,7.8],
    ['alder',-23124,-5464,6.3]])
  // On the division adjoining the vicarage the footpath cuts
  // diagonally through the gap. Don't put the gate square to the path.
  const a=[-23131,-5645.1],b=[-23132,-5640.6]
  thorn(g,[[-23114,-5719],[-23125,-5674],a],1.02,'laid')
  gate(a,b,1)
  thorn(g,[b,[-23137,-5610]],1.12)
  parcel([[-23137,-5607],[-23094,-5598],[-23105,-5586],[-23137,-5599]],bite)
  oval(-23131,-5642.6,4.37,1.8,.23,{colour:'#a49265',height:.029,priority:11})
}

export function swinbrookPastures(g){
  fords(g)
  springMead(g)
}
