import {burfordPastures} from './burfordPastures.js'
import {run,gradedSill,stack,pi,sides,iron,oak} from '../../architecture/range.js'
import {house,barn,boundary} from './ducklington.js'
import {orchard94} from './asthallPastures.js'
import {stoneRoof,rubble,honey,ashlar,green} from './burfordStone.js'
import {plot,light,entry} from './burfordStreetsPlots.js'
import {tree} from '../../landscape/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {parcel,lawn,path,pasture,gravel} from '../../landscape/cover.js'
import {burfordWalks} from '../../survey/burfordRoad.js'

// OS 25-inch SP2511 to SP3310. Enclosed folds and detached barns follow
// the hatch. Sheds around the open yards are less certain. Ridge heights,
// windows and farmhouse doors inferred where the old ranges have gone.
const farm={source:'OS 25-inch SP2511 plots 102 and 108',
  inferred:'Pitch, stacks, yard and field elevations, internal divisions'}
function fold(id,ends,depth,h,rise,doors,vents){
  const {front:f,ends:g}=plot(id,ends,depth,h,rise,rubble,{...farm,gableEnds:[1]})
  for(const [x,w] of doors){
    const height=Math.min(3.029,h-.317-gradedSill(f,x,w,.031,.19))
    const head=entry(f,'door-'+x,x,w,height,oak,'boarded',.031)
    f.box(x,head+.127,.072,w+.445,.232,.301,oak)
    for(const y of [head-.361,head-height+.361])f.box(x,y,.026,w-.072,.071,.042,iron)
  }
  for(const x of vents){
    const top=h-.387
    f.aperture({x,width:.189,base:top-.907,top})
    f.box(x,top-.453,-.131,.19,.908,.034,oak)
    f.box(x,top+.064,.022,.431,.129,.194,honey)
  }
  // Opening to the loft in the end of the range.
  if(depth>4)g[1].door({id:'hatch',x:0,width:1.117,height:1.358,kind:'boarded',sill:h-.656,paint:oak})
}

function whitehill(){
  const {front:f,rear,ends}=plot('whitehill/house',[-24266,-4774,-24271,-4787],9.76,5.21,3.35,honey,
    {...farm,gableEnds:[1]})
  for(const [i,x] of [-5.533,-2.716,.238,2.814,5.452].entries()){
    const outside=i===0||i===4
    if(i===2){
      const top=entry(f,'entry',x,1.203,2.145,green,'panelled')
      f.box(x,top+.146,.296,1.976,.169,.811,stoneRoof)
      for(const k of sides)f.beam(x+k*.828,top-.225,.029,x+k*.828,top+.091,.517,.105,oak)
    }else light(f,'room-'+i,x,1.532,outside?1.717:1.122,outside?1.116:1.534,3,0,outside?'casement':'sash')
    light(f,'front-'+i,x,4.017,outside?1.366:1.113,outside?1.185:1.429,3,0,outside?'casement':'sash')
    if(i===0)light(rear,'attic-'+i,-x,4.184,1.363,1.064,2,0,'casement')
  }
  light(ends[1],'dairy',1.344,1.611,2.276,1.331,3)
  entry(ends[1],'kitchen',-1.636)
  // Two shallow projections on the field side. The hatch gives
  // their offsets, not the height of the windows or the hip shape.
  for(const [x,w,d] of [[-3.898,3.168,1.539],[1.769,3.468,1.228]]){
    rear.bay({id:'field-'+x,x,width:w,frontWidth:w-.084,projection:d,base:-1.374,top:4.963,
      joinery:'casement',lights:3,returnLights:1,tiers:[{y:1.532,height:1.526},{y:4.061,height:1.405}],
      roof:{ridge:[[0,5.787,0]],out:.115,colour:stoneRoof,thickness:.089}})
    rear.obstacle(x,d/2,w,d)
  }
  entry(rear,'garden',-1.17)
  for(const k of sides)stack(f,k*6.117,8.177,-4.722,k===1?2:3,rubble)
  fold('whitehill/south',[-24284,-4777,-24308,-4776],4.28,3.19,2.32,
    [[-9.21,2.737],[-4.896,2.65],[.41,1.275],[7.54,2.591]],[-1.531,3.43,4.52,10.461])
  fold('whitehill/west',[-24308.27,-4776.15,-24317.05,-4784.73],3.8,2.57,1.95,
    [[-3.137,1.271],[2.017,2.091]],[-.942,4.742])
  fold('whitehill/gate',[-24281.1,-4789.2,-24285.61,-4798.18],5.36,3.92,2.48,
    [[-1.976,2.786],[2.977,1.468]],[.967])
  parcel([[-24312,-4782],[-24284,-4794],[-24275,-4778],[-24306,-4774]],gravel)
  path([[-24310,-4795],[-24302,-4778],[-24279,-4784]],2.87)
  // OS marks a windpump on the south side. Retain the site and infer
  // the tapered iron frame and vane. Installation date unconfirmed.
  const p=run(-24253.48,-4748.41,-24251.73,-4749.162)
  for(const i of sides)for(const j of sides){
    p.beam(i*.893,-.269,j*.893,i*.258,6.187,j*.258,.084,iron)
    for(let v=0;v<3;v++){
      const a=.864-.198*v,b=a-.198
      p.beam(i*a,v*2,j*a,-i*b,v*2+2,j*b,.041,iron)
      p.beam(i*a,v*2,j*a,i*b,v*2+2,-j*b,.041,iron)
    }
  }
  p.obstacle(0,0,1.79,1.79)
  p.cyl(0,6.37,0,.08,.174,.778,iron,8)
  p.beam(0,6.75,.569,0,6.75,-2.291,.111,iron)
  p.box(0,6.954,-1.872,.053,.764,1.017,'#817665')
  for(let i=0;i<14;i++){
    const t=i*pi/7,x=Math.cos(t),y=Math.sin(t)
    p.beam(0,6.75,.568,x*1.602,6.75+y*1.602,.568,.041,iron)
    p.box(x*1.117,6.75+y*1.117,.569,.95,.335,.065,'#877e72',0,t,.416)
  }
}

function westFarms(){
  // Whitehill Farm, plot 102, up the lane from the guide post.
  whitehill()
  // Plot 108 (.588 acres) at the first milestone. The family range
  // faces across the narrow yard to the doors of the longer shed.
  const {front:f,rear}=plot('milestone/house',[-24171.18,-4546.64,-24186.96,-4546.59],
    11.081,5.39,3.06,rubble,{...farm,hip:true})
  for(const x of [-6.112,-3.087,0,3.157,6.038]){
    if(x)light(f,'lower-'+x,x,1.533,Math.abs(x)>4?1.66:1.122,1.587,3,0,Math.abs(x)>4?'casement':'sash')
    light(f,'upper-'+x,x,4.167,1.224,1.483,3,0,Math.abs(x)>4?'casement':'sash')
    if(x)light(rear,'field-'+x,-x,3.817,1.319,1.348,2,0,'casement')
  }
  entry(f,'entry',0,1.161,2.246,green)
  entry(rear,'field-door',-.534)
  for(const k of sides)stack(f,k*3.167,8.056,-5.469,3,ashlar)
  fold('milestone/yard',[-24185.41,-4556.73,-24165.66,-4556.43],5.08,3.2,2.07,
    [[-6.319,2.76],[1.219,1.224],[6.967,2.827]],[-3.397,-2.139,4.181])
  fold('milestone/lane',[-24161,-4550,-24156,-4564],4.23,3.42,2.44,
    [[-4.87,1.183],[-.631,1.271],[4.844,1.792]],[-2.673,2.111])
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
  orchard94(g)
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
  const stands=[[-24219,-5037,55,-46],
    [-22489,-5114,23,35],[-22201,-5059,44,-19],
    [-21942,-5035,33,-29],[-21786,-5152,58,-17],[-21577,-5073,55,27],
    [-21436,-4801,21,60],[-21372,-4624,11,181],[-20812,-4220,85,-87]]
  const records=[]
  function plant(a,b,i){
    const standard=i%3===1,height=standard?9+2.5*Math.sin(a):6.72+1.57*Math.cos(b)
    const diameter=height*(standard?.051:.117)
    records.push({a,b,height,width:height*(standard?.79:.84),
      species:standard?'alder':'pollard',seed:fieldSeed(a,b)})
    g.block(a,b,diameter,diameter)
  }
  // SP2811, first bend below the Swan. The chord cuts through the
  // present channel. Follow the south-west bank all the way round.
  const bend=[[-22674,-5145],[-22666,-5139],[-22658,-5128],[-22650,-5118]]
  for(const [i,[a,b]] of bend.entries())plant(a,b,i)
  for(const [x,z,dx,dz] of stands){
    const n=Math.ceil(Math.hypot(dx,dz)/16)
    for(let i=0;i<n;i++){
      const a=x+dx*i/n+3*Math.cos(i+x),b=z+dz*i/n+3*Math.sin(i+z)
      plant(a,b,i)
    }
  }
  fieldTrees(g,records,[],{worldSpace:false})
  parcel([[-23183,-5393],[-23077,-5331],[-22917,-5202],[-23054,-5027],[-23249,-5081]],pasture)
  parcel([[-22592,-4965],[-22468,-4880],[-22544,-4765],[-22580,-4640],[-22814,-4751]],pasture)
}

export function burfordFarms(g){
  for(const [line,w] of burfordWalks)path(line,w)
  westFarms()
  burfordPastures(g)
  barrow(g)
  asthallFields(g)
  eastFarms(g)
  riverMeadows(g)
}
