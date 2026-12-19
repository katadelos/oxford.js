import {run,pi} from '../central/highSouthStone.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {stoneRoof} from './burfordStone.js'
import {broadleaf,tree,willow} from '../../landscape/trees.js'
import {parcel,lawn,path,pasture,gravel} from '../../landscape/cover.js'
import {burfordWalks} from '../../survey/burfordRoad.js'

// OS 25-inch SP2611 to SP3310. Enclosed folds and detached barns follow
// the hatch. Sheds around the open yards are less certain. Ridge heights,
// windows and farmhouse doors inferred where the old ranges have gone.
function westFarms(){
  // Whitehill Farm, plot 102, up the lane from the guide post.
  house([-24266,-4774,-24271,-4787],9.76,5.21,3.35,'wsdsw','wsssw')
  barn([-24284,-4771,-24308,-4770],4.28,3.19,2.32,stoneRoof)
  barn([-24310,-4770,-24320,-4778],3.8,2.57,1.95,stoneRoof)
  barn([-24277,-4788,-24281,-4800],5.36,3.92,2.48,stoneRoof)
  parcel([[-24312,-4782],[-24284,-4794],[-24275,-4778],[-24306,-4774]],gravel)
  path([[-24310,-4795],[-24302,-4778],[-24279,-4784]],2.87)
  // Plot 588 by the first milestone.
  house([-24173,-4550,-24186,-4550],9.87,5.39,3.06,'wsdsw','wswsw')
  barn([-24185,-4557,-24165,-4557],5.08,3.2,2.07,stoneRoof)
  barn([-24161,-4550,-24156,-4564],4.23,3.42,2.44,stoneRoof)
  path([[-24174,-4594],[-24163,-4581],[-24178,-4565]],2.6)
  // Sturt Farm on the open hill and Flat Barn in the dry valley.
  barn([-23599,-4151,-23581,-4138],7.56,3.96,2.11,stoneRoof)
  barn([-23610,-4142,-23603,-4153],3.56,2.8,2.07,stoneRoof)
  house([-23573,-4111,-23566,-4120],6.2,4.41,2.49,'wdw','www')
  path([[-23465,-4217],[-23567,-4139],[-23578,-4122]],3.24)
  barn([-23188,-4611,-23160,-4602],6.06,4.45,2.51,stoneRoof)
  barn([-23196,-4596,-23191,-4612],4.49,3.31,2.16,stoneRoof)
  barn([-23164,-4596,-23169,-4584],3.51,2.97,1.86,stoneRoof)
  path([[-23283,-4622],[-23206,-4597],[-23180,-4590]],2.42)
  boundary([[-23192,-4594],[-23165,-4585]],1.24)
}

function barrow(g){
  // Barrow Farm and Barrow Plantation. The mound is already in the EA
  // DTM. Revetment follows NHLE 1008414 (17 m across including wall).
  house([-21975,-3694,-21966,-3697],5.93,4.43,2.62,'wdw','www')
  barn([-21973,-3718,-21960,-3724],7,3.4,2.49,stoneRoof)
  barn([-21950,-3709,-21954,-3721],4.08,2.96,1.78,stoneRoof)
  barn([-22241,-3683,-22220,-3681],6.94,3.91,2.66,stoneRoof)
  path([[-21958,-3676],[-21961,-3699],[-21962,-3718]],2.73)
  const rim=[]
  for(let i=0;i<=24;i++){
    const a=i*pi/12
    rim.push([-22009.6+8.25*Math.cos(a),-3604.5+8.25*Math.sin(a)])
  }
  boundary(rim,.81)
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const a=-22392+13.8*i+Math.sin(i*j)*4,b=-3711+12.6*j+3.64*i
    tree(g,a,b,9.4+3.1*Math.sin(a),i,i%3!==1)
  }
  for(let j=0;j<4;j++)for(let i=0;i<9-2*j;i++){
    const a=-22034-15.5*i+3*Math.sin(i+j),b=-3694-14*j+Math.sin(a)*4
    tree(g,a,b,10.3+2.9*Math.sin(b),j,j===0)
  }
  for(let i=0;i<7;i++)tree(g,-22006+i*5.29,-3780+i*11.84,9.2+1.4*Math.sin(i),0,true)
  // Milestones with bench marks on the turnpike. No legible text assumed.
  for(const [a,b,t] of [[-24251,-4638,.49],[-22800,-3863,.32],[-21246,-3612,-.13]]){
    const f=run(a,b,a+Math.cos(t)*.61,b+Math.sin(t)*.61)
    f.box(0,.25,0,.54,1.25,.341,'#b3a382')
    f.cyl(0,.872,0,.266,.266,.348,'#bcac93',12,pi/2)
    f.obstacle(0,0,.54,.34)
  }
}

// SP2811 plots 70–71, orchard 94, and 124–125 on the Worsham lane.
function asthallFields(g){
  barn([-22228,-4604,-22200,-4605],7.11,4.06,2.47,stoneRoof)
  barn([-22233,-4599,-22233,-4610],4.3,2.74,1.91,stoneRoof)
  barn([-22204,-4592,-22215,-4592],5.19,2.83,2.17,stoneRoof)
  barn([-22180,-4626,-22179,-4612],3.47,2.61,1.69,stoneRoof)
  house([-22150,-4597,-22162,-4596],6.92,4.57,2.54,'wdww','www-')
  path([[-22185,-4598],[-22209,-4598],[-22224,-4597]],2.69)
  parcel([[-22173,-4629],[-22047,-4636],[-22042,-4593],[-22173,-4585]],lawn)
  hedge([[-22176,-4629],[-22044,-4637],[-22042,-4587],[-22172,-4581]],1.09)
  for(let j=0;j<3;j++)for(let i=j===2?2:0;i<8;i++){
    const a=-22170+16.28*i+1.42*Math.sin(i+j)
    broadleaf(g,a,-4621+13*j-i*.91+1.59*Math.sin(a),4.96+.85*Math.cos(a),true)
  }
  house([-22187,-4426,-22186,-4415],6.19,4.31,2.47,'wdw','www')
  barn([-22209,-4405,-22210,-4428],4.21,3.01,1.84,stoneRoof)
  barn([-22207,-4424,-22194,-4424],4.08,2.86,1.92,stoneRoof)
  house([-21847,-4917,-21831,-4918],6.21,4.64,2.51,'wwdww','w-w-w')
  barn([-21855,-4926,-21856,-4937],5.3,3.33,2.2,stoneRoof)
  house([-21805,-4904,-21821,-4902],5.58,4.56,2.38,'wdwwd','w-w-w')
  barn([-21803,-4895,-21784,-4898],3.92,2.46,1.87,stoneRoof)
  barn([-21815,-4876,-21819,-4896],4.1,3.11,1.92,stoneRoof)
  house([-21785,-4886,-21798,-4883],6.2,4.59,2.41,'dwww','www-')
}

function eastFarms(g){
  // Lower Field Farm in the river meadows.
  house([-20297,-4639,-20290,-4629],6.3,4.46,2.45,'wdw','www')
  barn([-20315,-4625,-20300,-4633],5.21,3.6,2.31,stoneRoof)
  barn([-20290,-4654,-20272,-4660],4.13,3.51,2.06,stoneRoof)
  path([[-20286,-4303],[-20281,-4460],[-20276,-4601],[-20288,-4645]],2.86)
  for(let i=0;i<12;i++)tree(g,-20399+6.2*i,-4579-3.4*i+Math.sin(i)*4,8.8+2.2*Math.cos(i))
  // Curbridge Down Farm at the junction with the south lane.
  house([-17883,-4120,-17896,-4123],6.4,4.73,2.49,'dwww','ww-w')
  barn([-17895,-4178,-17892,-4191],4.16,3.23,2.18,stoneRoof)
  barn([-17891,-4191,-17867,-4188],4.71,3.87,2.72,stoneRoof)
  barn([-17856,-4157,-17855,-4183],5,3.34,2.09,stoneRoof)
  path([[-17910,-4091],[-17902,-4141],[-17897,-4168],[-17881,-4181]],3.18)
  for(let i=0;i<9;i++){
    tree(g,-17900+i*.92,-4160-11.9*i,10+1.73*Math.sin(i),0,true)
    tree(g,-17842+i*1.4,-4152-12.7*i,11+2.73*Math.cos(i),0,true)
  }
}

// Tree symbols and copses alongside the meanders. Leave the hay meadows
// open. The interval between pollards and the crown spreads are inferred.
function riverMeadows(g){
  const stands=[[-25283,-5364,66,121],[-25137,-5313,29,47],[-24635,-4964,71,14],
    [-24481,-4991,65,22],[-24219,-5037,55,-46],[-23981,-5071,39,-41],
    [-23795,-5332,53,22],[-23414,-5474,89,4],[-23169,-5482,53,47],
    [-22671,-5150,42,29],[-22489,-5114,23,35],[-22201,-5059,44,-19],
    [-21942,-5035,33,-29],[-21786,-5152,58,-17],[-21577,-5073,55,27],
    [-21436,-4801,21,60],[-21372,-4624,11,181],[-20812,-4220,85,-87]]
  for(const [x,z,dx,dz] of stands){
    const n=Math.ceil(Math.hypot(dx,dz)/16)
    for(let i=0;i<n;i++){
      const a=x+dx*i/n+3*Math.cos(i+x),b=z+dz*i/n+3*Math.sin(i+z)
      if(i%3===1)broadleaf(g,a,b,9+2.5*Math.sin(a),true)
      else willow(g,a,b,6.72+1.57*Math.cos(b))
    }
  }
  parcel([[-23183,-5393],[-23077,-5331],[-22917,-5202],[-23054,-5027],[-23249,-5081]],pasture)
  parcel([[-22592,-4965],[-22468,-4880],[-22544,-4765],[-22580,-4640],[-22814,-4751]],pasture)
}

export function burfordFarms(g){
  for(const [line,w] of burfordWalks)path(line,w)
  westFarms()
  barrow(g)
  asthallFields(g)
  eastFarms(g)
  riverMeadows(g)
}
