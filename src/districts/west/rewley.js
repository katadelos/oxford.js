import {goodsYard,coalRoad,roadBuildings,gateOffices} from './rewleyYard.js'
import {terminus} from './rewleyTerminus.js'
import {run,face} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'

// Grid controls on the OS sheet. Locations of yard stock are illustrative.
const iron='#374440',wood='#594436',pale='#dfd2ae',rail='#888587'
const D=[-1,1],pi=Math.PI
function tracks(f,pts){
  for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[X,Z]=pts[i]
    const p=placed(f,(x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z),0),w=Math.hypot(x-X,z-Z)
    p.box(0,.013,0,3.44,.108,w,'#807566')
    for(const k of D)p.box(k*.748,.186,0,.081,.132,w+.09,rail)
    for(let j=0;j<Math.ceil(w/.91);j++)p.box(0,.102,-w/2+j*.91,2.57,.111,.23,wood)
  }
}
function swing(s){
  const f=placed(s,-548,-80,.437,0)
  f.cyl(0,.71,6,3.13,3.32,1.52,'#735043',22)
  f.cyl(0,1.5,6,2.89,2.89,.21,iron,24)
  for(const k of D){
    f.box(0,.82,k*15.11,6.19,1.88,4.96,'#88634d')
    f.box(k*1.54,1.86,0,.23,.86,28.04,iron)
    for(const y of [1.45,2.27])f.box(k*1.54,y,0,.46,.133,28.17,rail)
    for(let i=-13;i<=13;i++)f.box(k*1.54,1.86,i,.34,.85,.089,rail)
    f.box(k*.748,2.46,0,.091,.17,28.33,rail)
    f.box(k*2.24,2.97,0,.062,.066,28.4,iron)
    for(let i=-7;i<=7;i++)f.box(k*2.24,2.58,i*2,.074,.99,.076,iron)
    f.box(0,1.03,k*24,4.73,.48,20.24,'#807566',0,0,k*.111)
    for(const j of D)f.box(j*.748,1.377,k*24,.096,.152,20.35,rail,0,0,k*.111)
  }
  f.box(0,2.19,0,4.46,.17,28.14,wood)
  for(let i=-15;i<=15;i++)f.box(0,2.34,i*.91,3,.12,.21,'#735844')
}
export function rewley(s){
  terminus(s)
  tracks(s,[[-446.71,105.63],[-476,57],[-506,5],[-533.6,-49.2]])
  tracks(s,[[-476,57],[-467,87],[-439,145],[-410,194]])
  tracks(s,[[-493,27],[-487,68],[-469,121],[-445,156]])
  tracks(s,[[-520,-24],[-493,53],[-448,146],[-416,198]])
  tracks(s,[[-507,3],[-480,32],[-438,67],[-396,91],[-334,117],[-285,135]])
  tracks(s,[[-495,17],[-452,52],[-406,78],[-341,106]])
  for(let n=0;n<5;n++){
    const x=-390+n*6.96,z=91+(x+396)*26/62
    const wagon=placed(s.level(x,z),x,z,-Math.atan2(26,62),0)
    wagon.box(0,1.12,0,6.37,.32,2.43,wood)
    wagon.block(0,0,6.26,2.35)
    for(const k of D){
      for(const j of D)wagon.cyl(j*1.79,.668,k*.74,.42,.42,.15,iron,12,0,pi/2)
      for(let i=0;i<5;i++)wagon.box(0,1.39+i*.2,k*1.17,6.24,.177,.114,n%2?'#824b35':'#625340')
      wagon.box(k*3.08,1.78,0,.132,1.02,2.36,wood)
      for(let i=-2;i<=2;i++)wagon.box(i*1.49,1.72,k*1.26,.113,1.19,.095,iron)
    }
    wagon.ball(0,2.07,0,2.99,.59,1.12,'#353130')
  }
  swing(s)
  tracks(s,[[-562.38,-110.8],[-577,-148],[-593,-210],[-615,-299],[-649,-402],[-672,-509],[-684,-592],[-692,-713],[-696,-823],[-698,-948]])
  // Parallel sidings on the north bank by the Sheepwash engine shed.
  for(const offset of [6,11,16,21]){
    tracks(s,[[-571,-133],[-572-offset,-164],[-600-offset,-264],[-621-offset,-340],[-649,-402]])
  }
  goodsYard(s,tracks)
  gateOffices()
  roadBuildings()
  coalRoad()
  paving(s)
  forecourt(s)
}

// Compacted yard metal, darker cart road and stone edging at the
// iron drain. Keep the cambers of the actual survey under the aprons.
function paving(s){
  const strips=[
    [-394.32,230.58,-357.42,228.65,12.57,'#a8947c'],
    [-364.14,236.89,-372.71,221.411,9.51,'#a6937b'],
    [-370.11,225.23,-350.12,216.63,9.07,'#a8947c'],
    [-410.91,238.23,-422.07,193.4,8.21,'#988875'],
    [-441.86,189.49,-416.65,224.93,6.63,'#9c8b76'],
    [-448.64,229.08,-464.77,195.81,5.23,'#a9937e'],
    [-404.06,107.49,-326.73,140.24,7.12,'#877664']
  ]
  for(const [i,[x,z,X,Z,w,colour]] of strips.entries()){
    const f=placed(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0),l=Math.hypot(X-x,Z-z)
    f.box(0,-.051+i*.002,0,l,.143,w,colour)
    if(i===3){
      for(const k of D)f.box(0,.008,k*(w/2-.37),l,.057,.177,'#82725b')
    }
    if(i===0){
      f.box(-6.52,.023,4.345,l-13.04,.066,.188,'#b7a78d')
      f.box(-6.52,.029,4.095,l-13.04,.043,.309,'#766456')
      for(const u of [-16,-7,4.83])f.box(u,.047,4.095,.76,.038,.312,iron)
    }
  }
}

// POX0000485 / OA plate 14. A low, closely spaced picket fence with
// pointed heads, a high pictorial board and a lamp in front, one panel
// west of the Burgoyne's advertisement. No legible copy on the tall board.
function pickets(s,a,b,A,B,h=1.44,tint=wood,railings=false){
  const f=placed(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  const n=Math.ceil(f.w/(railings?.225:.176))
  const p=retain(f,'rewley/fence')
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    p.box(x,h*.444,0,railings?.032:.113,h*.99,.061,tint)
    if(!railings)p.gable(x,h*.939,0,.061,.119,.113,tint,pi/2)
    else p.cyl(x,h-.018,0,.008,.056,.141,tint,4)
  }
  for(const y of [.19,h-.244])p.box(0,y,-.066,f.w,.086,.081,tint)
  f.block(0,0,f.w,.173,false)
  return run(a,b,A,B)
}
function gate(s,a,b,turn,h=1.72){
  const g=placed(s.level(a,b),a,b,turn,0)
  g.box(0,h/2,0,.237,h+.22,.231,iron)
  g.box(0,h+.153,0,.352,.163,.341,pale)
  g.cyl(0,h+.32,0,.03,.17,.255,iron,6)
  g.obstacle(0,0,.327,.327)
  const leaf=retain(face(g,1.47,0),'rewley/gate')
  for(const y of [.19,h-.219])leaf.box(0,y,0,2.72,.087,.095,iron)
  for(let j=-6;j<=6;j++)leaf.box(j*.218,h/2,0,.05,h-.101,.064,iron)
  leaf.beam(-1.293,.19,.05,1.293,h-.217,.05,.074,iron)
  leaf.obstacle(0,0,2.72,.096)
}
function lamp(f,x){
  const p=retain(f,'rewley/forecourt-lamp')
  p.cyl(x,1.932,.32,.065,.107,4,iron)
  p.cyl(x,.367,.32,.132,.201,.93,iron,8)
  for(const y of [.86,3.806])p.cyl(x,y,.32,.18,.14,.152,iron)
  f.cyl(x,4.257,.32,.332,.191,.704,{gas:'#f8e0a2'},6)
  for(let j=0;j<6;j++){
    const u=Math.sin(j*pi/3),v=Math.cos(j*pi/3)
    p.beam(x+.19*u,3.904,.32+.19*v,x+.327*u,4.611,.32+.327*v,.031,iron)
  }
  p.cyl(x,4.77,.32,.046,.395,.343,iron,6)
  p.cyl(x,5.006,.32,.039,.097,.143,iron,6)
  f.obstacle(x,.32,.229,.229)
}
function forecourt(s){
  // The goods gate meets the GWR boundary at this one post.
  for(const [a,b,t] of [[-453,227,1.31],[-446,229.26,1.67],[-438.41,231.37,1.64],
    [-432.42,232.36,1.51],[-416,236.56,1.33],[-406.24,237.08,1.82],
    [-369.61,235.12,2.85],[-345.69,217.43,1.58],[-353.6,165.63,1.98]])gate(s,a,b,t)
  pickets(s,-432.42,232.36,-416,236.56,1.733,iron,true)
  const rank=pickets(s,-406.24,237.08,-369.61,235.12)
  for(const [x,label,w,bg,fg] of [[-10.71,'MAPLE & CO.',6.16,pale,iron],[-4.83,'BURGOYNE’S',4.72,'#6e3028',pale],
    [9.615,'BURGOYNE’S',3.871,pale,'#774231'],[15.87,'MAPLE & CO.',4.28,pale,iron]]){
    rank.box(x,.77,.061,w,1.122,.126,wood)
    rank.sign(label,x,.77,.136,w-.073,1.05,bg,fg)
  }
  rank.box(2.86,2.52,-.111,6.69,1.83,.18,wood)
  for(const k of D)rank.box(2.86+k*2.81,1.633,-.183,.152,3.5,.174,iron)
  rank.box(2.86,2.519,-.009,6.32,1.517,.039,'#776147')
  lamp(rank,-8.14)
  lamp(rank,17.91)
  // The carriage rail steps away from the porte-cochère to the
  // goods road. Keep the gap at its north end beside the clerk.
  const bar=run(-396.7,236.51,-394.18,226.43)
  for(let i=0;i<=5;i++)bar.box(bar.w*(i/5-.5),.585,0,.141,1.316,.142,iron)
  for(let j=1;j<=4;j++)bar.box(0,.273*j,0,bar.w,.073,.076,wood)
  bar.block(0,0,bar.w,.156,false)
  pickets(s,-362.79,209.55,-346.81,211.29,1.142,pale)
  pickets(s,-346.81,211.29,-345.69,217.43,1.142,pale)
  // Return along the coal lane north of the public walk.
  pickets(s,-342.17,155.59,-325,151.214,1.646)
  pickets(s,-325,151.214,-282,145.99,1.646)
  pickets(s,-282,145.99,-268,139.99,1.646)
}
