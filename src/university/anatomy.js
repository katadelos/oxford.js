import {path} from '../landscape/cover.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {elevation,bath,trim,stone} from './museumLights.js'

// Moore's Anatomy Building, 1891–93. The north OS gives the short
// return and rounded stair. Rebuilt 1954–56. Retain the reconstructed
// seven axes and three storeys. Infer cut stone sections, window
// divisions, positions around the stair and service doorway.
const slate=material('slate','#595d65'),oak=material('wood','#533924')
const water=profile(-.063,-.154).projection(.123).ovolo(.038,.039)
  .projection(.037).drip(.021,.011).projection(.026).fillet(.063).weather(.166,.052).points
const head=profile(-.028,-.034).projection(.099).fillet(.024).astragal(.013)
  .projection(.022).fillet(.036).weather(.096,.022).points

function light(f,x,y,w,h,id,n=3){
  stoneLight(f,id,x,y,w,h,n,1,{trim,sill:trim,rows:n===1?4:5})
  const r=w/2+.067
  course(f,reliefColour(trim),[[x-r,y+h/2+.082,0],[x+r,y+h/2+.082,0]],head)
  for(const k of sides)f.box(x+k*(r-.044),y+h/2-.022,.026,.088,.152,.091,trim)
}

function stairs(p,model){
  const r=3.54,a=r*Math.cos(pi/20),width=2*r*Math.sin(pi/20),h=12.424
  const stair=face(p,-10.91,-2.33,-pi/2)
  stair.cyl(0,(h-1.679)/2,0,r-.327,r-.327,h+1.679,bath,20,0,0,pi/20)
  stair.block(0,1.02,5.63,4.91)
  const angle=Math.tan(pi/20)
  for(let i=-5;i<=5;i++){
    const g=face(face(stair,0,0,i*pi/10),0,a)
    const f=elevation(model,'stair-'+(i+6),g,width,h,.382)
    for(const y of [.396,4,8,11.85,12.428])f.moulding({y,colour:trim,profile:water,mitres:[i===-5?0:angle,i===5?0:angle]})
    if(i%2===0){
      for(const y of [2.03,6.09,10.08])light(f,0,y,.781,1.89,'light-'+y,1)
    }
    f.obstacle(0,-.354,width,.699)
  }
  stair.cyl(0,15.23,0,.071,3.8,5.68,slate,20,0,0,pi/20)
  for(let i=0;i<20;i++){
    const t=(i+.5)*pi/10
    stair.beam(3.781*Math.cos(t),12.402,3.781*Math.sin(t),0,18.151,0,.033,'#767570')
  }
  stair.cyl(0,18.199,0,.041,.132,.46,'#676463',16)
  stair.ball(0,18.37,0,.104,.121,.104,trim)
}

function entrance(f){
  const y=.414,base=groundLevel(f,0,1.14),n=Math.max(1,Math.ceil((y-base)/.158))
  f.door({id:'east',width:1.64,height:2.49,sill:y,kind:'panelled',paint:oak,trim:oak,paired:true,
    fanlight:'square',fanHeight:.661})
  for(const k of sides){
    for(let j=0;j<9;j++)f.box(k*.951,y+.175+j*.35,.039,j%2?.268:.321,.344,.181,trim)
    f.box(k*.945,y+.135,.087,.359,.271,.238,stone)
  }
  course(f,reliefColour(trim),[[-1.128,3.728,0],[1.128,3.728,0]],water)
  const iron=material('iron','#383536')
  // An eleven-inch going leaves a full stride of gravel beyond the
  // bottom nosing. Take both rails through the same pitch points.
  const going=.2794,nose=.507+(n-1)*going
  path([f.survey(0,nose),f.survey(0,7.03),[556.98,-459.81]],1.98)
  for(const k of sides){
    const x=k*1.014
    f.beam(x,y+.921,.247,x,base+.921,.247+n*going,.046,iron)
    for(let j=0;j<n;j++){
      const z=.247+j*going,h=y-j*(y-base)/n
      f.cyl(x,h+.439,z,.014,.014,.912,iron,10)
      f.cyl(x,h+.027,z,.032,.044,.061,iron,12)
      f.cyl(x,h+.66,z,.024,.024,.034,iron,12)
      if(!j)f.beam(x,y+.921,0,x,y+.921,z,.046,iron)
    }
  }
  for(let j=0;j<n;j++){
    const level=y-j*(y-base)/n,w=1.117+j*.051,z=.507+j*going
    f.box(0,(level+base-.409)/2,z/2,w*2,level-base+.411,z,stone)
    f.box(0,level-.029,z,w*2+.021,.055,.056,trim)
    for(const k of sides)f.box(k*w*.428,level+.001,z-.127,.006,.004,.244,'#a78e6e')
  }
}

export function anatomy(m){
  const p=face(m,-2.21,-96.86),g=face(p,0,-5.635,pi)
  g.w=22.4
  const {model,front:f,left}=streetRange({id:'university-museum/anatomy',period:1907,
    depth:11.27,eaves:11.89,base:-1.602,wall:bath,gableEnds:sides,roof:{rise:3.79,cover:slate},
    source:'OS 25-inch north, Anatomy 1891–93.',inferred:'Fenestration, materials, roofs, doorway and stair.'},g)
  for(let j=-3;j<=3;j++){
    for(const y of [2,5.99,9.99]){
      if(!j&&y===2)entrance(f)
      else light(f,j*2.79,y,1.82,2.62,'room-'+j+'-'+y)
    }
    if(j<3){
      const x=(j+.5)*2.79
      f.box(x,5.834,.073,.248,11.784,.225,stone)
      f.box(x,.146,.099,.334,.975,.256,stone)
    }
  }
  for(const y of [2,6,9.85])for(let j=-1;j<=1;j++)
    light(left,j*3.15,y,1.86,2.61,'room-'+j+'-'+y)
  for(const y of [.408,4,8,11.85]){
    course(p,reliefColour(trim),[[11.2,y,5.635],[11.2,y,-5.635],[-10.91,y,-5.635]],water)
  }
  stairs(p,model)
  eavesGutter(f,20.85,11.845,.206,-.764)
  for(const x of [-10.375,9.751])fallPipe(f,x,11.845,groundLevel(f,x),.206,.254)
}
