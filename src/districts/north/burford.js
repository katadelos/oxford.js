import {BufferGeometry,Color,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {lowerHigh} from './burfordLower.js'
import {market} from './burfordMarket.js'
import {upperPlots} from './burfordYards.js'
import {oak,trim,slate,groundLevel} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {burfordHill,hillWalks} from '../../survey/burford.js'
import {mitres} from '../../survey/streetProfile.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {plots,house,alley,light,entry} from './burfordPlots.js'
import {honey,rubble,ashlar,wash,ochre,green,lake,blue} from './burfordStone.js'
import {policeCourt} from './burfordCivic.js'
import {parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {landmarkTree} from '../../landscape/v2/trees.js'

// Burford about 1913. OS 25-inch SP2512 and SP2511 for changes of
// line, passages and yards, NHLE grid references for the numbering.
// Fronts and ridges checked against EA 1 m composite DSM minus DTM.
// The upper High Street climbs about 20 m in 200. Short ranges each
// have their own sill. Undocumented doors, shops and dormers inferred.
export function burford(g){
  lowerHigh()
  market()
  theHill(g)
  upperPlots(g)
}

// No 139, NHLE 1224184. Four later sashes and the older stair light.
// Reinstate timber at the south end in place of the C20 mullions.
// The two outside heads of the six-light are pierced below quatrefoils.
function hall(f){
  house(f,'hill/139',8.66,6.62,3.32,rubble,
    [['l',5.34,1.247,2.114,.361],['M',8.178,2.791,1.791,1.611],['m',11.76,1.423,2.032,1.508]],
    [['s',1.321,1.094,4.532,1.841],['s',3.781,1.117,4.532,1.841],['s',6.249,1.078,4.986,1.639],
      ['s',9.426,1.139,4.986,1.639],['c',11.881,1.304,5.169,1.271]],
    {source:'NHLE 1224184, SP2512512027',paint:oak,pipe:12.989,stacks:[[.849,3,1.387],[12.674,2,1.277]],verge:true,detail(g){
      const order=gothicOrder(g,{stone:ashlar,trim,edge:honey})
      const end={tiers:[{head:1.241,cusps:3,rise:.273},{roundel:{radius:.156,foils:4,y:1.487}}]}
      const x=2.438-g.w/2
      order.window(g,{id:'hall-light',x,width:3.713,height:1.898,rise:.142,sill:.371,
        jamb:.094,mullion:.116,rail:.078,depth:.147,design:{lights:[end,{},{},{},{},end]}})
      order.label(g,{x,width:3.921,spring:2.396,drop:.207})
      order.label(g,{x:5.34-g.w/2,width:1.569,spring:2.517,rise:.502})
      order.finish()
      for(let j=0;j<8;j++)g.box(x+(j-3.5)*.483,2.754,.073,.147,.219,.198,oak)
      g.box(3.097,3.061,.037,6.271,.205,.183,oak)
      g.course({y:.183,height:.221,depth:.262,material:honey})
    }})
}

// Taunt POX0117536 and POX0117534. From the market the terraces
// separate into a pair of short climbs either side of the grass.
function theHill(g){
  plots(25869.61,5569.05,25883.9,5515.3,[
    [5564.89,'hill/swan-east',8.12,5.89,3.38,honey,[['s',.961,1.13],['m',2.917,1.831]],
      [['s',1.111,1.083],['c',3.064,1.158]],{end:-1,stacks:[[.668,2,1.429]],returnFace(f){
        entry(f,'lane-door',1.613,1.048,green)
        light(f,'lane-sash',-1.052,4.375,1.189,1.682)
      }}],
    [5560.5,'hill/swan-pair',8.26,6.04,3.43,honey,[['d',.96,1.057],['m',2.991,1.849]],
      [['c',1.289,1.19],['s',3.183,1.117]],{pipe:4.223,paint:green}],
    [5555.27,'hill/east-cross',9.23,6.26,3.11,rubble,[['m',1.668,2.199],['l',4.143,1.062]],
      [['m',1.516,1.917],['m',3.996,1.63]],{stacks:[[4.553,3,1.573]],paint:oak,verge:1}],
    [5547.71,'hill/east-sashes',9.61,6.4,3.18,ashlar,
      [['s',1.332,1.202],['d',3.898,1.147,2.202,.289],['s',6.427,1.207]],
      [['s',1.332,1.202],['s',3.898,1.202],['s',6.427,1.207]],{paint:blue,pipe:.154,stacks:[[.914,3],[7.047,2]]}],
    [5540.51,'hill/east-attic',9.33,5.29,3.13,ochre,[['d',1.034,1.057],['m',3.256,2.042],['c',5.966,1.153]],
      [['s',1.791,1.121],['c',5.432,1.215]],{attic:[[3.132,1.784]],stacks:[[6.631,2,1.537,0,true]]}],
    [5534.71,'hill/east-lime',7.81,5.62,3.02,wash,[['c',1.111,1.15],['d',2.863,.985],['s',4.673,1.168]],
      [['s',1.69,1.133],['s',4.531,1.14]],{paint:blue,pipe:.127}],
    [5528.52,'hill/hall-north',7.48,5.64,2.88,honey,[['s',1.681,1.121],['d',4.381,1.127]],
      [['s',1.673,1.119],['s',4.38,1.117]],{stacks:[[5.633,2,1.696]],verge:1}],
    [5515.3,hall]
  ])
  plots(25883.9,5515.3,25899.96,5442.32,[
    // NHLE 1267021. Keep the four sashes across the White Horse
    // including the single bay over the wide carriage opening.
    [5512.01,alley,'hill/white-horse-entry',8.21,5.61,2.85,rubble,2.58],
    [5505.84,'hill/white-horse',9.36,5.51,3.01,rubble,[['s',1.159,1.191],['l',3.07,1.088,2.219],['s',5.062,1.191]],
      [['s',1.162,1.101],['s',3.072,1.101],['s',5.061,1.101]],{source:'NHLE 1267021',paint:lake,pipe:6.064,stacks:[[2.352,2,1.86]]}],
    // No 145 Old Beams. One sash on each floor and studded passage.
    [5499.46,'hill/old-beams',6.73,4.73,2.4,honey,[['d',1.337,.959],['s',3.458,1.173],['l',5.577,.896]],
      [['s',3.452,1.184,3.571,1.337]],{source:'NHLE 1224041',cover:slate,paint:oak,pipe:.127}],
    [5493.71,'hill/east-mullions',7.36,4.42,2.28,rubble,[['m',1.822,1.992],['l',4.369,.982,1.943]],
      [['m',1.749,1.81,3.444,1.091],['c',4.311,1.111,3.552,1.018]],{paint:oak,stacks:[[.634,2,1.621]]}],
    [5486.75,'hill/east-white',6.54,4.61,2.61,wash,[['c',1.273,1.182],['d',3.022,1.038],['m',5.484,2.064]],
      [['c',2.179,1.153],['s',5.421,1.119,3.534,1.255]],{paint:green,attic:[[1.961]],stacks:[[6.411,2]],pipe:3.893}],
    [5476.45,'hill/east-hood',7.95,5.06,2.87,ashlar,[['s',1.976,1.193],['p',5.226,1.189],['s',8.527,1.191]],
      [['s',1.976,1.197],['s',5.226,1.193],['s',8.527,1.194]],{paint:blue,stacks:[[.926,3],[9.889,2]],pipe:10.232}],
    [5467.15,'hill/east-long',7.49,5.33,3.36,rubble,[['d',1.32,1.047],['m',4.043,2.131],['s',7.286,1.139]],
      [['m',1.952,1.803],['s',5.366,1.164],['s',7.981,1.159]],{paint:oak,attic:[[2.875],[7.032]],stacks:[[5.048,3,1.652]]}],
    [5457.3,'hill/east-double',8.71,5.6,2.87,honey,[['s',1.443,1.13],['d',3.596,1.01],['s',6.085,1.16],['d',8.749,1.009]],
      [['s',1.508,1.126],['s',5.123,1.16],['s',8.612,1.154]],{pipe:4.665,stacks:[[.78,2],[9.461,2]]}],
    [5442.32,'hill/east-end',7.69,5.18,2.85,rubble,
      [['m',1.969,2.06],['d',4.165,.972],['c',6.457,1.209],['c',8.854,1.174],['d',11.313,1.012],['m',13.557,2.058]],
      [['c',2.153,1.11],['m',6.443,1.881],['c',9.686,1.157],['c',13.097,1.144]],
      {end:1,attic:[[2.131],[7.931],[12.765]],stacks:[[4.853,3],[10.643,3]],pipe:14.892}]
  ])
  plots(25918.8,5492.51,25891.85,5577.16,[
    [5501.84,'hill/west-lane',6.81,4.41,2.89,ochre,[['s',1.722,1.157,1.915,1.446],['d',4.534,1.052],['s',7.642,1.168]],
      [['s',1.73,1.191,3.568,1.119],['s',7.521,1.161,3.22,1.389]],{paint:green,end:-1,attic:[[3.149],[7.383]],stacks:[[.779,3]]}],
    [5508.89,'hill/west-yard',7.96,5.08,2.76,rubble,[['c',1.594,1.192],['d',3.279,1.094],['s',5.447,1.111]],
      [['c',1.939,1.19],['c',5.316,1.144]],{stacks:[[6.642,2]],pipe:3.974}],
    [5515.86,'hill/west-parapet',8.51,6.47,3.19,ashlar,[['s',1.441,1.214],['p',3.671,1.184],['s',5.94,1.217]],
      [['s',1.441,1.214],['s',3.671,1.214],['s',5.94,1.217]],{parapet:true,paint:lake,stacks:[[.789,3,1.83]],pipe:7.009}],
    [5525.47,'hill/above-court',9.14,5.83,3.27,honey,[['s',1.679,1.19],['c',3.797,1.136],['l',5.879,1.102],['m',8.268,1.987]],
      [['m',1.79,1.877],['s',4.968,1.209],['m',8.339,2.004]],{paint:oak,attic:[[3.889],[7.999]],verge:1,stacks:[[9.319,3]]}],
    [5539.3,policeCourt],
    [5546.94,'hill/below-court',7.98,5.29,3.16,rubble,[['m',1.749,2.036],['d',4.401,1.03],['m',6.491,1.917]],
      [['m',1.764,1.992],['m',6.293,1.94]],{gables:[[1.893,3.712,2.521,1.101],[6.135,3.639,2.398,1.066]],paint:oak,verge:-1,stacks:[[4.153,3]]}],
    [5553.2,'hill/west-pair',7.47,5.54,3.07,honey,[['d',1.177,.991],['m',3.321,1.962],['s',5.53,1.094]],
      [['m',1.933,1.946],['s',5.124,1.074]],{paint:green,pipe:.118}],
    [5559.4,'hill/west-render',7.86,5.96,3.21,wash,[['s',1.396,1.134],['d',3.286,1.131],['c',5.113,1.136]],
      [['s',1.689,1.181],['s',4.775,1.188]],{paint:blue,stacks:[[.763,3,1.74,0,true]]}],
    [5564.73,'hill/west-sash',8.61,6.23,3.22,rubble,[['d',1.415,1.084],['s',3.764,1.256]],
      [['s',1.468,1.227],['s',3.767,1.229]],{pipe:5.417,stacks:[[4.699,3]]}],
    [5570.34,'hill/west-cross',7.28,6.52,3.25,honey,[['m',1.868,2.103],['l',4.366,1.13]],
      [['m',1.839,1.999],['s',4.391,1.119]],{gables:[[2.945,5.836,3.213,1.319]],paint:oak,pipe:.174}],
    [5577.16,'hill/west-inn',8.99,5.66,3.17,rubble,[['s',1.437,1.133],['d',3.277,1.147],['s',5.527,1.18]],
      [['s',1.408,1.123],['s',3.419,1.131],['s',5.619,1.131]],{paint:oak,attic:[[1.776],[5.322]],stacks:[[6.316,3,1.492]]}]
  ])
  plots(25929.99,5419.92,25919.53,5484.6,[
    [5429.75,'hill/west-end',7.47,4.97,2.7,honey,[['s',1.862,1.143],['d',5.069,1.113],['s',8.09,1.144]],
      [['s',1.866,1.136],['s',8.097,1.136]],{paint:green,end:-1,stacks:[[1.051,3,1.59],[9.118,2]],pipe:6.84}],
    [5437.88,'hill/west-loft',6.94,5.16,2.71,rubble,[['d',1.071,.99],['c',3.568,1.132],['s',6.431,1.171]],
      [['c',2.177,1.114],['c',6.289,1.152]],{attic:[[4.633]],stacks:[[7.371,2]]}],
    [5444.91,'hill/west-lights',6.39,5.04,2.84,ochre,[['m',2.241,2.177],['d',5.277,1.13]],
      [['c',1.779,1.149],['m',5.119,1.849]],{pipe:.162,stacks:[[.659,2,1.134]]}],
    [5451.12,'hill/west-ledge',6.74,4.93,2.81,rubble,[['l',.989,1.041],['m',3.141,1.849],['c',5.162,1.128]],
      [['c',1.631,1.079],['c',4.631,1.104]],{paint:lake,stacks:[[5.507,2,1.645,0,true]]}],
    [5457.04,'hill/west-upper',6.61,4.51,2.47,wash,[['c',1.718,1.211],['d',4.382,.99]],
      [['c',1.712,1.166],['c',4.269,1.146]],{pipe:.109}],
    [5462.55,'hill/west-lower',6.37,4.64,2.21,rubble,[['d',1.297,1.011],['c',3.746,1.148]],
      [['c',1.513,1.13],['c',3.762,1.13]],{stacks:[[.716,3]],back:.769}],
    [5471.9,'hill/west-middle',6.97,4.68,2.19,honey,[['c',1.76,1.138],['d',4.131,1.002],['c',7.076,1.111]],
      [['c',1.743,1.163],['s',7.073,1.168]],{paint:blue,attic:[[3.938,1.443,.41]],stacks:[[8.67,2,1.632]],pipe:5.37}],
    [5478.3,'hill/west-turn',6.4,4.49,2.07,rubble,[['s',1.686,1.123],['d',4.261,1.018]],
      [['c',1.699,1.111,3.459,1.09],['c',4.323,1.129,3.314,1.155]],{paint:green,stacks:[[.678,2,1.151]]}],
    [5484.6,'hill/west-gap',6.87,4.58,2.43,honey,[['l',1.019,1.017],['s',3.123,1.153],['c',5.101,1.141]],
      [['c',1.808,1.166],['s',4.718,1.139]],{end:1,stacks:[[5.719,2,1.823]],pipe:.117}]
  ])
  greensward()
  for(const p of [[-25895,-5557,10.6],[-25903,-5531,8.4],[-25909.8,-5499,11.1],
    [-25917,-5464,8.4],[-25921,-5430,8.2],[-25881,-5539,8.2],
    [-25894,-5493,7.7]])broadleaf(g,...p,true)
  landmarkTree(g,-25902,-5457,8.5,'oak',{spread:.94})
}

// SP2511 and Gretton frontispiece. A low lip of turf between the kerb
// and the higher walk. Its section, wear at crossings and tree sizes
// are inferred. Leave the approaches to the court and White Horse bare.
function greensward(){
  const [road,,,sections]=burfordHill,normal=mitres(road)
  const east=-25900,south=-5500,f=site(0,0,east,south)
  const vertices=[],colours=[],indices=[]
  const edge=new Color('#a29363'),grass=new Color(lawn.colour),tone=new Color()
  function at(line,z){
    const i=line.findIndex(p=>p[1]>=z)
    const [x,b]=line[i-1],[X,B]=line[i]
    return x+(X-x)*(z-b)/(B-b)
  }
  for(const [side,[walk,width]] of hillWalks.entries()){
    const k=side?1:-1
    const kerb=road.map(([x,z],i)=>{
      const {width,left,right}=sections[i],[dx,dz]=normal[i]
      const r=k*(width/2+(side?right:left))
      return [x+dx*r,z+dz*r]
    })
    const spans=side?[[-5564,-5534],[-5530,-5491],[-5486,-5424]]:[[-5564,-5516],[-5511,-5431]]
    for(const [a,b] of spans){
      const n=Math.ceil((b-a)/.83),inside=[],outside=[]
      for(let j=0;j<=n;j++){
        const z=a+(b-a)*j/n,x=at(kerb,z),X=at(walk,z)+k*width/2
        inside.push([x,z])
        outside.push([X,z])
        const w=Math.abs(X-x),end=Math.min(1,z-a,b-z)
        for(let i=0;i<=7;i++){
          const t=i/7,u=x+(X-x)*t,v=vertices.length/3
          const crown=Math.min(end,1,t*w*2.1,(1-t)*w*2.1)
          const growth=.52+.26*Math.sin(2*u+z)+.22*Math.cos(5*u-3*z)
          // The short blades root in the terrain below this lip. Only
          // lift the backing by a couple of centimetres at the crown.
          const h=groundLevel(f,u-east,z-south)-.012+crown*(.026+.012*growth)
          vertices.push(u-east,h,z-south)
          tone.copy(edge).lerp(grass,crown).multiplyScalar(.72+.46*growth).toArray(colours,colours.length)
          if(i&&j){
            if(side)indices.push(v-9,v-8,v,v-9,v,v-1)
            else indices.push(v-9,v,v-8,v-9,v-1,v)
          }
        }
      }
      parcel(inside.concat(outside.reverse()),{...lawn,height:.118})
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colours,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const bank=new Mesh(geometry,new MeshLambertMaterial({vertexColors:true}))
  bank.receiveShadow=true
  bank.userData.maxRange=380
  f.add(bank)
}
