import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {run,face,groundLevel,oak,iron,trim,pi,sides,slate} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {honey,rubble,ashlar,stoneRoof,darkRoof} from './burfordStone.js'
import {house,light,roofscape} from './burfordPlots.js'

// NHLE 1224322. Five bays turn onto the cobbled way from the Bear.
// At the far end the open ground floor is recorded, the number of
// posts and the framing above the stone pads are conjectural.
function bearCourt(){
  const u=run(-25864.38,-5844.91,-25842.77,-5841.63)
  const axes=[2.093,6.271,10.423,14.623,18.715]
  house(u,'bear/court',3.044,5.206,2.151,honey,
    [['m',2.093,1.712],['l',5.624,1.076],['s',7.576,1.093],['s',10.423,1.254],
      ['c',14.623,1.196],['l',16.746,1.068],['s',18.715,1.163]],
    axes.map((a,i)=>[i===0?'m':'c',a,i===0?1.61:1.132,4.011,1.245]),
    {rear:false,stacks:[[4.366,2,1.441],[16.637,2,1.182]],source:'NHLE 1224322 and OS SP2512',pipe:10.956})
  const f=run(-25866.73,-5837.73,-25863.87,-5848.13)
  const w=f.w,d=4.197,h=5.556,r=2.596,base=2.681
  const stone=material('rubble',rubble)
  const m=building(f,{id:'burford/bear/cross',period:1913,width:w,depth:d,eaves:h,wall:stone,
    source:'NHLE 1224322, SP2512',inferred:'Post positions and upper floor divisions',roof:{rise:r,cover:stoneRoof}})
  f.box(0,(h+base)/2,-d/2,w,h-base,d-.32,stone)
  f.box(0,base-.074,-d/2,w,.187,d,oak)
  const front=m.elevation('front',f,{base,skin:true})
  const rear=m.elevation('rear',face(f,0,-d,pi),{base,skin:true})
  front.door({id:'fodder',x:.516,sill:base+.05,width:1.791,height:2.031,kind:'boarded',paired:true,paint:oak})
  for(const k of sides){
    light(front,'loft-'+k,k*4.076,4.166,1.189,1.158,'c')
    light(rear,'vent-'+k,k*3.271,4.317,.676,.868,'c')
    for(const j of sides)front.box(.516+k*.644,3.782+j*.692,.029,.47,.054,.065,iron)
  }
  for(const x of [-w/2+.16,-2.286,2.734,w/2-.16]){
    f.box(x,base-.241,-d/2,.195,.186,d,oak)
    for(const z of [-.157,-d+.157]){
      const y=groundLevel(f,x,z)
      f.box(x,y-.121,z,.371,.814,.371,ashlar)
      f.box(x,(y+base+.13)/2,z,.236,base-y-.36,.236,oak)
      f.obstacle(x,z,.371,.371)
      for(const k of sides)if(Math.abs(x+k*.926)<w/2)f.beam(x,base-.963,z,x+k*.926,base-.187,z,.138,oak)
    }
  }
  roofscape(f,m,d,h,r,stone,{verge:true})
  parcel([[-25842.9,-5842.98],[-25864.47,-5846.61],[-25866.89,-5838.11],[-25844.92,-5832.63]],gravel)
  path([[-25830,-5838],[-25835,-5838.86],[-25843,-5840.08],[-25855,-5841.9],[-25871.35,-5843.88]],2.291)
}

// Old burgage backs east of the market. The narrower buildings on
// SP2512 disappear on later maps. Use the surviving pitches from the
// EA surface and leave gaps under unhatched extensions and through ways.
function swanYards(){
  house(run(-25836.52,-5612.86,-25813.52,-5603.17),'wysdom/store',4.42,3.511,2.372,rubble,
    [['g',2.171,2.762,2.374],['c',6.916,1.107],['g',10.231,2.444,2.249],['l',17.241,1.061],['m',21.321,1.949]],[],
    {rear:false,end:1,returnFace(g){light(g,'hay',0,3.731,.893,.936,'c')}})
  house(run(-25846.27,-5604.11,-25833.18,-5598.16),'highway/yard',4.737,4.709,2.177,honey,
    [['c',2.219,1.245],['l',4.852,1.053],['m',7.523,1.754],['g',11.281,2.811,2.418]],
    [['c',2.169,1.229],['c',6.077,1.143],['c',11.241,1.329]],
    {rear:false,stacks:[[.899,2,.969]],pipe:13.782})
  house(run(-25849.73,-5596.87,-25830.68,-5588.97),'swan/mews',4.394,3.89,2.343,rubble,
    [['g',2.108,2.922,2.7],['l',5.473,1.083],['c',7.328,1.218],['l',11.269,1.13],
      ['c',13.071,1.09],['g',17.784,3.218,2.763]],
    [['c',7.328,.961,3.073,.796],['c',13.071,1.07,3.073,.796]],
    {rear:false,attic:[[2.122,1.687,.095],[17.784,1.711,.095]]})
  house(run(-25856.79,-5581.04,-25840.15,-5573.41),'swan/lane',5.284,4.531,2.321,honey,
    [['c',1.879,1.239],['l',4.043,1.021],['s',6.301,1.137],['g',12.24,2.816,2.357],['m',16.348,1.668]],
    [['c',1.854,1.202,3.598,.991],['c',6.306,1.143,3.598,.991],['c',16.348,1.143,3.598,.991]],
    {rear:false,stacks:[[4.199,2,1.07]],end:1,pipe:8.071})
  path([[-25853.7,-5565.4],[-25849.34,-5575.3],[-25839.14,-5571.4],[-25832.31,-5577.97]],1.76)
}

// West side of Sheep Street brewery yard. The maltings and the
// open space of the Lamb are divided by a stepped line of gables.
// SP2412 and EA 1 m surface. Yard trades and loading heights inferred.
function brewery(){
  const body=run(-26016.03,-5751.87,-26010.53,-5764.14)
  house(body,'brewery/middle',4.618,4.613,2.917,honey,
    [['l',1.647,.97],['m',4.205,1.624],['g',9.392,2.956,2.446]],
    [['c',1.65,.948,3.651,.839],['c',4.205,.948,3.651,.839],['c',9.405,1.237,3.651,.928]],
    {pipe:5.241,cover:slate,rear:false,stacks:[[.798,2,1.513,0,true]],end:1})
  const rear=run(-25995.67,-5723.42,-25990.43,-5735.71)
  house(rear,'brewery/loft',5.282,6.643,2.631,rubble,
    [['m',1.836,1.68],['g',5.194,2.61,2.483],['l',9.076,1.142],['c',11.967,1.053]],
    [['c',1.831,1.232,4.317,1.435],['c',8.889,1.196,4.317,1.435],['c',11.926,1.197,4.317,1.435]],
    {rear:false,verge:1,cover:darkRoof,detail(g){
      const x=5.211-g.w/2
      g.door({id:'loft',x,width:1.96,height:2.026,sill:3.422,kind:'boarded',paint:oak,paired:true})
      g.box(x,5.729,.614,.271,.262,1.55,oak)
      g.beam(x,5.689,1.047,x,6.377,.071,.131,oak)
      g.cyl(x,5.483,1.171,.16,.16,.076,iron,10,pi/2)
      g.box(x,3.353,.157,2.203,.156,.493,ashlar)
    }})
  house(run(-25986.28,-5751.79,-25992.88,-5737.22),'brewery/brewhall',4.957,5.38,2.623,honey,
    [['g',2.771,2.434,2.452],['l',6.263,1.024],['m',10.127,1.732],['m',13.724,1.732]],
    [['c',2.774,1.191],['c',6.283,1.191],['c',10.117,1.191],['c',13.73,1.191]],
    {rear:false,cover:slate,stacks:[[14.931,1,3.141,0,true]],pipe:7.123})
  parcel([[-26007.67,-5729.02],[-26002.61,-5743.51],[-25996.06,-5743.4],[-26002.86,-5726.41]],gravel)
}

export function backCourts(){
  bearCourt()
  swanYards()
  brewery()
}
